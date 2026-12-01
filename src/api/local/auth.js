import { BackendError, clone, createId, nowIso } from "./store";

// Local, browser-only accounts. Passwords are salted and hashed with
// SHA-256 before being stored; nothing leaves the device.

const USERS_KEY = "auth:users";
const SESSION_KEY = "auth:session";

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

// Accounts listed in VITE_ADMIN_EMAILS (comma separated) get the admin role,
// which unlocks the admin-only screens such as content editing.
const ADMIN_EMAILS = String(import.meta.env.VITE_ADMIN_EMAILS || "")
  .split(",")
  .map(normalizeEmail)
  .filter(Boolean);

function publicUser(user) {
  if (!user) return null;
  // eslint-disable-next-line no-unused-vars
  const { password_hash, password_salt, ...rest } = user;
  return clone({ ...rest, role: ADMIN_EMAILS.includes(rest.email) ? "admin" : rest.role || "user" });
}

export function createAuth({ storage, bus }) {
  const readUsers = () => storage.read(USERS_KEY, []);
  const writeUsers = (users) => storage.write(USERS_KEY, users);
  const sessionUserId = () => storage.read(SESSION_KEY, null);

  const currentUser = () => {
    const id = sessionUserId();
    if (!id) return null;
    return readUsers().find((u) => u.id === id) || null;
  };

  const startSession = (user) => {
    storage.write(SESSION_KEY, user.id);
    bus.emit("auth", { type: "login", user: publicUser(user) });
    return { access_token: user.id, user: publicUser(user) };
  };

  const auth = {
    // Synchronous helper used internally by the entity store.
    currentUser: () => publicUser(currentUser()),

    async me() {
      const user = currentUser();
      if (!user) throw new BackendError("Autenticação necessária", 401);
      return publicUser(user);
    },

    async isAuthenticated() {
      return Boolean(currentUser());
    },

    async register({ email, password, full_name } = {}) {
      const normalized = normalizeEmail(email);
      if (!normalized || !password) throw new BackendError("Informe e-mail e senha.", 400);
      if (String(password).length < 6) throw new BackendError("A senha precisa ter pelo menos 6 caracteres.", 400);
      const users = readUsers();
      if (users.some((u) => u.email === normalized)) {
        throw new BackendError("Este e-mail já está cadastrado. Faça login.", 409);
      }
      const salt = createId();
      const user = {
        id: createId(),
        email: normalized,
        full_name: full_name || normalized.split("@")[0],
        role: "user",
        extra_data: {},
        created_date: nowIso(),
        updated_date: nowIso(),
        password_salt: salt,
        password_hash: await hashPassword(password, salt),
      };
      writeUsers([...users, user]);
      return { email: normalized };
    },

    // No e-mail is sent in the local edition, so any 6-digit code is accepted.
    async verifyOtp({ email, otpCode } = {}) {
      if (!/^\d{6}$/.test(String(otpCode || ""))) throw new BackendError("Digite um código de 6 dígitos.", 400);
      const user = readUsers().find((u) => u.email === normalizeEmail(email));
      if (!user) throw new BackendError("Conta não encontrada.", 404);
      return startSession(user);
    },

    async resendOtp() {
      return { success: true };
    },

    async loginViaEmailPassword(email, password) {
      const user = readUsers().find((u) => u.email === normalizeEmail(email));
      if (!user) throw new BackendError("E-mail ou senha inválidos", 401);
      const hash = await hashPassword(password, user.password_salt);
      if (hash !== user.password_hash) throw new BackendError("E-mail ou senha inválidos", 401);
      return startSession(user);
    },

    async loginWithProvider() {
      throw new BackendError(
        "O login com Google não está disponível nesta versão local. Entre com e-mail e senha.",
        501
      );
    },

    setToken(token) {
      if (readUsers().some((u) => u.id === token)) storage.write(SESSION_KEY, token);
    },

    async updateMe(changes = {}) {
      const user = currentUser();
      if (!user) throw new BackendError("Autenticação necessária", 401);
      // eslint-disable-next-line no-unused-vars
      const { id, email, role, password_hash, password_salt, ...allowed } = changes;
      const updated = {
        ...user,
        ...allowed,
        extra_data: { ...(user.extra_data || {}), ...(allowed.extra_data || {}) },
        updated_date: nowIso(),
      };
      writeUsers(readUsers().map((u) => (u.id === user.id ? updated : u)));
      bus.emit("auth", { type: "update", user: publicUser(updated) });
      return publicUser(updated);
    },

    // Accounts live only in this browser and no e-mail is ever sent, so a
    // reset link cannot be delivered. Say so instead of pretending.
    async resetPasswordRequest() {
      throw new BackendError(
        "Nesta versão as contas ficam salvas só neste navegador e nenhum e-mail é enviado. Se esqueceu a senha, crie uma nova conta.",
        501
      );
    },

    async resetPassword({ email, newPassword } = {}) {
      const user = email ? readUsers().find((u) => u.email === normalizeEmail(email)) : currentUser();
      if (!user) throw new BackendError("Link de redefinição inválido ou expirado.", 400);
      const salt = createId();
      const updated = { ...user, password_salt: salt, password_hash: await hashPassword(newPassword, salt) };
      writeUsers(readUsers().map((u) => (u.id === user.id ? updated : u)));
      return { success: true };
    },

    logout(redirectUrl) {
      storage.remove(SESSION_KEY);
      bus.emit("auth", { type: "logout" });
      if (redirectUrl !== undefined) window.location.assign(typeof redirectUrl === "string" ? redirectUrl : "/");
    },

    redirectToLogin() {
      window.location.assign("/login");
    },

    async deleteAccount() {
      const user = currentUser();
      if (!user) return;
      writeUsers(readUsers().filter((u) => u.id !== user.id));
      storage.remove(SESSION_KEY);
    },
  };

  return auth;
}
