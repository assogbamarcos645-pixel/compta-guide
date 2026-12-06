/* ============================================================
   js/auth.js — Authentification obligatoire (Supabase Auth)
   Inscription, connexion, réinitialisation et synchronisation cloud
   ============================================================ */

(() => {
  "use strict";

  const cfg = window.SUPABASE_CONFIG || {};
  const isConfigured = !!(
    cfg.url &&
    cfg.anonKey &&
    !cfg.url.includes("VOTRE_SUPABASE") &&
    !cfg.anonKey.includes("VOTRE_SUPABASE") &&
    window.supabase &&
    typeof window.supabase.createClient === "function"
  );

  const client = isConfigured ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  let currentUser = null;
  let currentProfile = null;
  const listeners = [];
  const saveTimers = {};

  const gate = () => document.getElementById("authGate");
  const userBar = () => document.getElementById("userAccountBar");
  const userLabel = () => document.getElementById("userAccountName");

  const setMsg = (text, isError = false) => {
    const el = document.getElementById("authMsg");
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.className = "auth-msg " + (isError ? "err" : "ok");
    el.textContent = text;
  };

  const showGate = (visible) => {
    const g = gate();
    if (g) g.hidden = !visible;
    document.body.classList.toggle("auth-locked", visible);
  };

  const updateTopbarUser = () => {
    const bar = userBar();
    const lbl = userLabel();
    if (!bar || !lbl) return;
    if (currentUser) {
      const name = (currentProfile && currentProfile.full_name) ||
        (currentUser.user_metadata && currentUser.user_metadata.full_name) ||
        currentUser.email ||
        "Étudiant";
      lbl.textContent = name;
      bar.hidden = false;
    } else {
      bar.hidden = true;
      lbl.textContent = "";
    }
  };

  const fetchProfile = async (userId) => {
    if (!client || !userId) return null;
    try {
      const { data, error } = await client
        .from("profiles")
        .select("id, full_name, email, role, plan, premium_until")
        .eq("id", userId)
        .single();
      if (!error && data) return data;
      // Fallback si la colonne role n'est pas encore migrée
      const fallback = await client
        .from("profiles")
        .select("id, full_name, email, plan, premium_until")
        .eq("id", userId)
        .single();
      return fallback.data ? { ...fallback.data, role: "student" } : null;
    } catch (e) {
      return null;
    }
  };

  const notifyListeners = () => {
    listeners.forEach((fn) => {
      try { fn(window.AUTH.getUser()); } catch (e) {}
    });
  };

  const handleSession = async (session) => {
    if (session && session.user) {
      currentUser = session.user;
      currentProfile = await fetchProfile(currentUser.id);
      showGate(false);
      updateTopbarUser();
      notifyListeners();
    } else {
      currentUser = null;
      currentProfile = null;
      showGate(true);
      updateTopbarUser();
      notifyListeners();
    }
  };

  // Bascule des onglets (Connexion / Inscription / Mot de passe oublié)
  const switchTab = (tab) => {
    setMsg("");
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      const on = btn.dataset.authTab === tab;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    const fLogin = document.getElementById("formLogin");
    const fSignup = document.getElementById("formSignup");
    const fReset = document.getElementById("formReset");
    if (fLogin) fLogin.hidden = tab !== "login";
    if (fSignup) fSignup.hidden = tab !== "signup";
    if (fReset) fReset.hidden = tab !== "reset";
  };

  const initUI = () => {
    const notice = document.getElementById("authSetupNotice");
    if (notice) notice.hidden = isConfigured;

    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.authTab));
    });

    const linkForgot = document.getElementById("linkForgotPwd");
    if (linkForgot) linkForgot.addEventListener("click", () => switchTab("reset"));

    const linkBackLogin = document.getElementById("linkBackLogin");
    if (linkBackLogin) linkBackLogin.addEventListener("click", () => switchTab("login"));

    const linkLegalFromAuth = document.getElementById("authOpenLegal");
    if (linkLegalFromAuth) {
      linkLegalFromAuth.addEventListener("click", () => {
        const lm = document.getElementById("legalModal");
        if (lm) lm.hidden = false;
      });
    }

    // Formulaire de connexion
    const formLogin = document.getElementById("formLogin");
    if (formLogin) {
      formLogin.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!client) {
          setMsg("Supabase n'est pas encore configuré. Renseignez js/supabase-config.js.", true);
          return;
        }
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const btn = document.getElementById("btnLoginSubmit");
        btn.disabled = true;
        setMsg("");
        try {
          const { data, error } = await client.auth.signInWithPassword({ email, password });
          if (error) {
            setMsg("Identifiants incorrects ou compte non confirmé (" + error.message + ").", true);
          } else if (data && data.session) {
            await handleSession(data.session);
          }
        } catch (err) {
          setMsg("Erreur réseau lors de la connexion.", true);
        } finally {
          btn.disabled = false;
        }
      });
    }

    // Formulaire d'inscription
    const formSignup = document.getElementById("formSignup");
    if (formSignup) {
      formSignup.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!client) {
          setMsg("Supabase n'est pas encore configuré. Renseignez js/supabase-config.js.", true);
          return;
        }
        const fullName = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;
        const consent = document.getElementById("signupConsent").checked;

        if (fullName.length < 2) {
          setMsg("Veuillez saisir votre nom et prénom(s).", true);
          return;
        }
        if (password.length < 8) {
          setMsg("Le mot de passe doit contenir au moins 8 caractères.", true);
          return;
        }
        if (!consent) {
          setMsg("Veuillez accepter les mentions légales et la politique de confidentialité.", true);
          return;
        }

        const btn = document.getElementById("btnSignupSubmit");
        btn.disabled = true;
        setMsg("");
        try {
          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } }
          });
          if (error) {
            setMsg("Impossible de créer le compte : " + error.message, true);
          } else if (data && data.session) {
            await handleSession(data.session);
          } else {
            setMsg("Compte créé ! Vérifiez votre boîte e-mail pour confirmer votre adresse puis connectez-vous.", false);
            switchTab("login");
            setMsg("Compte créé ! Vérifiez votre boîte e-mail pour confirmer votre adresse puis connectez-vous.", false);
          }
        } catch (err) {
          setMsg("Erreur réseau lors de l'inscription.", true);
        } finally {
          btn.disabled = false;
        }
      });
    }

    // Formulaire mot de passe oublié
    const formReset = document.getElementById("formReset");
    if (formReset) {
      formReset.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!client) {
          setMsg("Supabase n'est pas encore configuré. Renseignez js/supabase-config.js.", true);
          return;
        }
        const email = document.getElementById("resetEmail").value.trim();
        const btn = document.getElementById("btnResetSubmit");
        btn.disabled = true;
        setMsg("");
        try {
          const { error } = await client.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + window.location.pathname
          });
          if (error) setMsg("Erreur : " + error.message, true);
          else setMsg("Un lien de réinitialisation a été envoyé à " + email + ".", false);
        } catch (err) {
          setMsg("Erreur réseau lors de l'envoi du lien.", true);
        } finally {
          btn.disabled = false;
        }
      });
    }

    // Déconnexion
    const btnLogout = document.getElementById("btnLogout");
    if (btnLogout) {
      btnLogout.addEventListener("click", () => window.AUTH.signOut());
    }
  };

  window.AUTH = {
    isConfigured,
    getClient() {
      return client;
    },
    getUser() {
      if (!currentUser) return null;
      return {
        id: currentUser.id,
        email: currentUser.email,
        fullName: (currentProfile && currentProfile.full_name) ||
          (currentUser.user_metadata && currentUser.user_metadata.full_name) ||
          "",
        role: (currentProfile && currentProfile.role) || "student",
        plan: (currentProfile && currentProfile.plan) || "free",
        premiumUntil: (currentProfile && currentProfile.premium_until) || null
      };
    },
    isAdmin() {
      const role = (currentProfile && currentProfile.role) || "student";
      return role === "admin" || role === "teacher";
    },
    onAuthChange(cb) {
      if (typeof cb === "function") listeners.push(cb);
    },
    async signOut() {
      if (client) {
        try { await client.auth.signOut(); } catch (e) {}
      }
      await handleSession(null);
    },
    async syncLoad(levelId) {
      if (!client || !currentUser) return null;
      try {
        const { data, error } = await client
          .from("user_progress")
          .select("data")
          .eq("user_id", currentUser.id)
          .eq("level_id", levelId)
          .single();
        if (error || !data) return null;
        return data.data || null;
      } catch (e) {
        return null;
      }
    },
    async syncLoadAll() {
      if (!client || !currentUser) return {};
      try {
        window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: "syncing" } }));
        const { data, error } = await client
          .from("user_progress")
          .select("level_id, data")
          .eq("user_id", currentUser.id);
        if (error || !Array.isArray(data)) {
          window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: "synced" } }));
          return {};
        }
        const out = {};
        data.forEach((row) => { out[row.level_id] = row.data || {}; });
        window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: "synced" } }));
        return out;
      } catch (e) {
        window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: "offline" } }));
        return {};
      }
    },
    async updateProfileName(fullName) {
      if (!client || !currentUser) return { ok: false, error: "Non connecté" };
      const clean = String(fullName || "").trim().slice(0, 80);
      if (clean.length < 2) return { ok: false, error: "Nom trop court (2 caractères min.)." };
      try {
        const { error: pErr } = await client
          .from("profiles")
          .update({ full_name: clean, updated_at: new Date().toISOString() })
          .eq("id", currentUser.id);
        if (pErr) return { ok: false, error: pErr.message };
        await client.auth.updateUser({ data: { full_name: clean } });
        if (currentProfile) currentProfile.full_name = clean;
        else currentProfile = { id: currentUser.id, full_name: clean, email: currentUser.email, plan: "free" };
        updateTopbarUser();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: "Erreur réseau." };
      }
    },
    syncSave(levelId, payload) {
      if (!client || !currentUser) return;
      clearTimeout(saveTimers[levelId]);
      window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: "syncing" } }));
      saveTimers[levelId] = setTimeout(async () => {
        try {
          const { error } = await client
            .from("user_progress")
            .upsert(
              {
                user_id: currentUser.id,
                level_id: levelId,
                data: payload,
                updated_at: new Date().toISOString()
              },
              { onConflict: "user_id,level_id" }
            );
          window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: error ? "offline" : "synced" } }));
        } catch (e) {
          window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state: "offline" } }));
        }
      }, 900);
    }
  };

  // Initialisation au chargement du DOM
  const boot = async () => {
    initUI();
    if (!client) {
      showGate(true);
      return;
    }
    try {
      const { data } = await client.auth.getSession();
      await handleSession(data ? data.session : null);
      client.auth.onAuthStateChange((_event, session) => {
        handleSession(session);
      });
    } catch (e) {
      showGate(true);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
