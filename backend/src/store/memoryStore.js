"use strict";
/* Adaptador de almacenamiento en memoria. Implementa la misma interfaz que
 * pgStore para poder ejecutar y probar el backend sin base de datos.
 * El aislamiento por inquilino se aplica filtrando por consultancy_id, igual
 * que hace la RLS en PostgreSQL. */
const { genId, genCode, genToken } = require("../config");

function createMemoryStore() {
  const consultancies = new Map();
  const users = new Map();
  const centers = new Map();
  const campaigns = new Map();
  const links = new Map();
  const interviews = new Map();
  const audits = [];
  const resetTokens = new Map(); // recuperación de contraseña por correo

  const byToken = (token) => [...links.values()].find((l) => l.token === token) || null;
  const uniqueCode = () => { let c; do { c = genCode(); } while ([...campaigns.values()].some((x) => x.code === c)); return c; };

  return {
    kind: "memory",

    // ---- consultora / usuarios ----
    async createConsultancy({ name, cif }) { const id = genId(); const row = { id, name, cif: cif || null, created_at: new Date().toISOString() }; consultancies.set(id, row); return row; },
    async createUser(consultancy_id, { email, password_hash, display_name, role = "consultant" }) {
      const id = genId(); const row = { id, consultancy_id, email: email.toLowerCase(), password_hash, display_name: display_name || null, role, created_at: new Date().toISOString() };
      users.set(id, row); return row;
    },
    async findUserByEmail(email) { return [...users.values()].find((u) => u.email === email.toLowerCase()) || null; },
    async getUserById(id) { return users.get(id) || null; },
    async updateUserPassword(id, password_hash) { const u = users.get(id); if (!u) return null; u.password_hash = password_hash; return { id }; },
    async updateUserDisplayName(id, display_name) { const u = users.get(id); if (!u) return null; u.display_name = display_name || null; return u; },
    async listUsers(consultancy_id) { return [...users.values()].filter((u) => u.consultancy_id === consultancy_id).sort((a, b) => (a.created_at < b.created_at ? -1 : 1)); },
    async deleteUser(consultancy_id, id) { const u = users.get(id); if (!u || u.consultancy_id !== consultancy_id) return null; users.delete(id); return { id }; },
    async countOwners(consultancy_id) { return [...users.values()].filter((u) => u.consultancy_id === consultancy_id && u.role === "owner").length; },
    async getConsultancy(id) { return consultancies.get(id) || null; },

    // ---- recuperación de contraseña por correo ----
    async createPasswordResetToken(userId, tokenHash, expiresAt) {
      const id = genId();
      const row = { id, user_id: userId, token_hash: tokenHash, expires_at: expiresAt, used_at: null, created_at: new Date().toISOString() };
      resetTokens.set(id, row); return row;
    },
    async getPasswordResetToken(tokenHash) { return [...resetTokens.values()].find((t) => t.token_hash === tokenHash) || null; },
    async markPasswordResetTokenUsed(id) { const t = resetTokens.get(id); if (t) t.used_at = new Date().toISOString(); },
    async invalidateUserResetTokens(userId) { for (const t of resetTokens.values()) if (t.user_id === userId && !t.used_at) t.used_at = new Date().toISOString(); },

    // ---- centros ----
    // Guarda también los datos de autoprotección (Directriz Básica, Orden
    // INT/1068/2026): ocupación, alumnado de 0 a 6 años, otras personas no
    // autoevacuables y datos informativos (altura, centro especial).
    async createCenter(consultancy_id, d) {
      const id = genId(); const row = {
        id, consultancy_id, name: d.name, ownership: d.ownership, stages: d.stages || null,
        num_students: d.num_students != null ? d.num_students : null, ccaa: d.ccaa || null,
        num_teaching_staff: d.num_teaching_staff != null ? d.num_teaching_staff : null,
        num_non_teaching_staff: d.num_non_teaching_staff != null ? d.num_non_teaching_staff : null,
        num_other_people: d.num_other_people != null ? d.num_other_people : null,
        height_ge_28m: !!d.height_ge_28m,
        special_evacuation: !!d.special_evacuation,
        num_students_0_6: d.num_students_0_6 != null ? d.num_students_0_6 : null,
        num_non_self_evacuable: d.num_non_self_evacuable != null ? d.num_non_self_evacuable : null,
        created_at: new Date().toISOString(),
      };
      centers.set(id, row); return row;
    },
    async listCenters(consultancy_id) { return [...centers.values()].filter((c) => c.consultancy_id === consultancy_id); },
    async getCenter(consultancy_id, id) { const c = centers.get(id); return c && c.consultancy_id === consultancy_id ? c : null; },
    async updateCenter(consultancy_id, id, patch) { const c = centers.get(id); if (!c || c.consultancy_id !== consultancy_id) return null; Object.assign(c, patch); return c; },

    // ---- campañas ----
    async createCampaign(consultancy_id, center_id, d) {
      const id = genId(); const row = { id, consultancy_id, center_id, code: uniqueCode(), status: "open", opens_at: new Date().toISOString(), closes_at: null, retention_until: d.retention_until || null, model_state: null, created_by: d.created_by || null, created_at: new Date().toISOString() };
      campaigns.set(id, row); return row;
    },
    async getCampaign(consultancy_id, id) { const c = campaigns.get(id); return c && c.consultancy_id === consultancy_id ? c : null; },
    async updateCampaign(consultancy_id, id, patch) { const c = await this.getCampaign(consultancy_id, id); if (!c) return null; Object.assign(c, patch); return c; },

    // ---- modelos guardados (listar y estado editable) ----
    // Devuelve también los datos de autoprotección del centro.
    async listCampaigns(consultancy_id) {
      return [...campaigns.values()].filter((c) => c.consultancy_id === consultancy_id)
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .map((c) => {
          const center = centers.get(c.center_id) || {};
          const count = [...interviews.values()].filter((i) => i.campaign_id === c.id).length;
          return {
            id: c.id, code: c.code, status: c.status, created_at: c.created_at, retention_until: c.retention_until,
            center_name: center.name || null, ownership: center.ownership || null, stages: center.stages || null,
            num_students: center.num_students != null ? center.num_students : null,
            ccaa: center.ccaa || null,
            num_teaching_staff: center.num_teaching_staff != null ? center.num_teaching_staff : null,
            num_non_teaching_staff: center.num_non_teaching_staff != null ? center.num_non_teaching_staff : null,
            num_other_people: center.num_other_people != null ? center.num_other_people : null,
            height_ge_28m: !!center.height_ge_28m,
            special_evacuation: !!center.special_evacuation,
            num_students_0_6: center.num_students_0_6 != null ? center.num_students_0_6 : null,
            num_non_self_evacuable: center.num_non_self_evacuable != null ? center.num_non_self_evacuable : null,
            interview_count: count,
          };
        });
    },
    async deleteCampaignByCode(consultancy_id, code) {
      const campaign = [...campaigns.values()].find((c) => c.code === code && c.consultancy_id === consultancy_id);
      if (!campaign) return null;
      campaigns.delete(campaign.id);
      for (const [id, i] of interviews) if (i.campaign_id === campaign.id) interviews.delete(id);
      for (const [id, l] of links) if (l.campaign_id === campaign.id) links.delete(id);
      return { campaign_id: campaign.id };
    },
    async getModelState(consultancy_id, id) { const c = await this.getCampaign(consultancy_id, id); return c ? (c.model_state || null) : null; },
    async saveModelState(consultancy_id, id, state) { const c = await this.getCampaign(consultancy_id, id); if (!c) return null; c.model_state = state; return c.model_state; },
    // Variantes por código de sala (las que usa la app).
    async getModelStateByCode(consultancy_id, code) {
      const c = [...campaigns.values()].find((x) => x.code === code && x.consultancy_id === consultancy_id);
      if (!c) return undefined; // undefined = campaña inexistente
      return c.model_state || null;
    },
    async saveModelStateByCode(consultancy_id, code, state) {
      const c = [...campaigns.values()].find((x) => x.code === code && x.consultancy_id === consultancy_id);
      if (!c) return undefined;
      c.model_state = state; return c.model_state;
    },

    // ---- enlaces de participante ----
    async createLink(consultancy_id, campaign_id, d) {
      const id = genId(); const row = { id, consultancy_id, campaign_id, token: genToken(), assigned_role: d.assigned_role || null, expires_at: d.expires_at || null, used_at: null, created_at: new Date().toISOString() };
      links.set(id, row); return row;
    },

    // ---- entrevistas ----
    async listInterviews(consultancy_id, campaign_id) {
      return [...interviews.values()].filter((i) => i.consultancy_id === consultancy_id && i.campaign_id === campaign_id)
        .map((i) => ({ id: i.id, role: i.role, alias: i.respondent_alias, submitted_at: i.submitted_at, answers: i.answers, comments: i.comments || {} }));
    },
    async resetResponses(consultancy_id, campaign_id) {
      for (const [id, i] of interviews) if (i.consultancy_id === consultancy_id && i.campaign_id === campaign_id) interviews.delete(id);
    },

    // ---- acceso público por token (sin contexto de inquilino) ----
    async getPublicByToken(token) {
      const link = byToken(token); if (!link) return null;
      const campaign = campaigns.get(link.campaign_id); const center = centers.get(campaign.center_id);
      return { consultancy_id: link.consultancy_id, link, campaign, center };
    },
    async submitInterview(token, { role, alias, answers, comments }) {
      const link = byToken(token); if (!link) throw Object.assign(new Error("token no válido"), { code: "invalid_token" });
      if (link.expires_at && new Date(link.expires_at) < new Date()) throw Object.assign(new Error("enlace caducado"), { code: "link_expired" });
      const campaign = campaigns.get(link.campaign_id);
      if (campaign.status !== "open") throw Object.assign(new Error("campaña cerrada"), { code: "campaign_closed" });
      const id = genId();
      interviews.set(id, { id, consultancy_id: link.consultancy_id, campaign_id: link.campaign_id, participant_link_id: link.id, role: link.assigned_role || role, respondent_alias: alias || null, submitted_at: new Date().toISOString(), answers, comments: comments || {} });
      link.used_at = new Date().toISOString();
      return id;
    },

    // ---- acceso por código de sala (para el flujo de la app) ----
    async findCampaignByCode(code) { return [...campaigns.values()].find((c) => c.code === code) || null; },
    async getRoomForTenant(cid, code) {
      const campaign = [...campaigns.values()].find((c) => c.code === code);
      if (!campaign || campaign.consultancy_id !== cid) return null;
      const center = centers.get(campaign.center_id);
      const rows = [...interviews.values()].filter((i) => i.campaign_id === campaign.id)
        .map((i) => ({ id: i.id, role: i.role, alias: i.respondent_alias, submitted_at: i.submitted_at, answers: i.answers, comments: i.comments || {} }));
      return { campaign, center, interviews: rows };
    },
    async getRoomPublic(code) {
      const campaign = [...campaigns.values()].find((c) => c.code === code);
      if (!campaign) return null;
      const center = centers.get(campaign.center_id);
      return { center: { name: center.name }, status: campaign.status };
    },
    async submitInterviewByCode(code, { role, alias, answers, comments }) {
      const campaign = [...campaigns.values()].find((c) => c.code === code);
      if (!campaign) throw Object.assign(new Error("código no válido"), { code: "invalid_code" });
      if (campaign.status !== "open") throw Object.assign(new Error("campaña cerrada"), { code: "campaign_closed" });
      const id = genId();
      interviews.set(id, { id, consultancy_id: campaign.consultancy_id, campaign_id: campaign.id, participant_link_id: null, role, respondent_alias: alias || null, submitted_at: new Date().toISOString(), answers, comments: comments || {} });
      return { id, consultancy_id: campaign.consultancy_id };
    },
    async updateInterview(consultancy_id, interviewId, { role, alias, answers, comments }) {
      const iv = interviews.get(interviewId);
      if (!iv || iv.consultancy_id !== consultancy_id) return null;
      if (role) iv.role = role;
      iv.respondent_alias = alias || null;
      iv.answers = answers || {};
      const clean = {};
      Object.keys(iv.answers).forEach((qid) => { const a = iv.answers[qid]; if ((a === "parcial" || a === "ns") && comments && comments[qid]) clean[qid] = comments[qid]; });
      iv.comments = clean;
      return { id: interviewId };
    },
    async resetByCodeForTenant(cid, code) {
      const campaign = [...campaigns.values()].find((c) => c.code === code && c.consultancy_id === cid);
      if (!campaign) return null;
      for (const [id, i] of interviews) if (i.campaign_id === campaign.id) interviews.delete(id);
      return { campaign_id: campaign.id };
    },

    // ---- auditoría ----
    async addAudit(consultancy_id, e) {
      const row = { id: audits.length + 1, consultancy_id, actor_user_id: e.actor_user_id || null, action: e.action, entity: e.entity || null, entity_id: e.entity_id || null, ip: e.ip || null, created_at: new Date().toISOString() };
      audits.push(row); return row;
    },
    async listAudit(consultancy_id, { limit = 50 } = {}) {
      return audits.filter((a) => a.consultancy_id === consultancy_id).slice(-limit).reverse();
    },
  };
}

module.exports = { createMemoryStore };
