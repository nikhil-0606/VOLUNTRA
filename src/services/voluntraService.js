import {
  SEED_ACTIVITIES,
  SEED_APPLICATIONS,
  SEED_NOTIFICATIONS,
  SEED_OPPORTUNITIES,
  SEED_ORGANIZATIONS,
  SEED_USERS,
  CATEGORY_META,
} from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { assetUrl } from '../lib/assetUrl';

const STORAGE_KEYS = {
  users: 'voluntra_users_v1',
  organizations: 'voluntra_organizations_v1',
  opportunities: 'voluntra_opportunities_v1',
  applications: 'voluntra_applications_v1',
  activities: 'voluntra_activities_v1',
  notifications: 'voluntra_notifications_v1',
  session: 'voluntra_session_v1',
  contactMessages: 'voluntra_contact_messages_v1',
};

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function ensureSeedData() {
  readStore(STORAGE_KEYS.users, SEED_USERS);
  readStore(STORAGE_KEYS.organizations, SEED_ORGANIZATIONS);
  readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
  readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
  readStore(STORAGE_KEYS.activities, SEED_ACTIVITIES);
  readStore(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS);
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}

export const voluntraService = {
  mode: isSupabaseConfigured ? 'supabase' : 'local',

  async getSessionUser() {
    ensureSeedData();
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) return null;
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (!profile) return null;
      return {
        id: profile.id,
        role: profile.role,
        fullName: profile.full_name,
        email: profile.email,
        phone: profile.phone || '',
        location: profile.location || '',
        skills: profile.skills || [],
        interests: profile.interests || [],
        bio: profile.bio || '',
        createdAt: profile.created_at,
      };
    }

    const sessionId = localStorage.getItem(STORAGE_KEYS.session);
    if (!sessionId) return null;
    const users = readStore(STORAGE_KEYS.users, SEED_USERS);
    return sanitizeUser(users.find((u) => u.id === sessionId) || null);
  },

  async login({ email, password }) {
    ensureSeedData();
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error) throw new Error(error.message);
      const user = await this.getSessionUser();
      return user;
    }

    const users = readStore(STORAGE_KEYS.users, SEED_USERS);
    const match = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!match || match.passwordHash !== password) {
      throw new Error('Invalid email or password. Please check your credentials and try again.');
    }
    localStorage.setItem(STORAGE_KEYS.session, match.id);
    return sanitizeUser(match);
  },

  async logout() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      return;
    }
    localStorage.removeItem(STORAGE_KEYS.session);
  },

  async registerVolunteer({
    fullName,
    email,
    phone,
    password,
    location,
    skills,
    interests,
  }) {
    ensureSeedData();
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
      });
      if (error) throw new Error(error.message);
      const userId = data.user.id;
      const { error: profileError } = await supabase.from('users').insert({
        id: userId,
        role: 'volunteer',
        full_name: fullName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        location: location.trim(),
        skills,
        interests,
      });
      if (profileError) throw new Error(profileError.message);
      return await this.getSessionUser();
    }

    const users = readStore(STORAGE_KEYS.users, SEED_USERS);
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists. Please log in instead.');
    }

    const newUser = {
      id: uid('usr-vol'),
      role: 'volunteer',
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: password,
      location: location.trim(),
      skills: Array.isArray(skills) ? skills : [],
      interests: Array.isArray(interests) ? interests : [],
      bio: '',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeStore(STORAGE_KEYS.users, users);
    localStorage.setItem(STORAGE_KEYS.session, newUser.id);

    this._addNotification(
      newUser.id,
      'Welcome to Voluntra!',
      'Your volunteer profile is ready. Explore community opportunities near you.'
    );

    return sanitizeUser(newUser);
  },

  async registerOrganization({
    contactName,
    organizationName,
    tagline,
    description,
    email,
    phone,
    password,
    location,
    website,
    focusAreas,
  }) {
    ensureSeedData();
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
      });
      if (error) throw new Error(error.message);
      const userId = data.user.id;
      const { error: userErr } = await supabase.from('users').insert({
        id: userId,
        role: 'organization',
        full_name: contactName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        location: location.trim(),
        interests: focusAreas,
      });
      if (userErr) throw new Error(userErr.message);

      const { error: orgErr } = await supabase.from('organizations').insert({
        owner_id: userId,
        name: organizationName.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        location: location.trim(),
        website: website.trim(),
        focus_areas: focusAreas,
      });
      if (orgErr) throw new Error(orgErr.message);
      return await this.getSessionUser();
    }

    const users = readStore(STORAGE_KEYS.users, SEED_USERS);
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists. Please log in instead.');
    }

    const newUser = {
      id: uid('usr-org'),
      role: 'organization',
      fullName: contactName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: password,
      location: location.trim(),
      skills: ['Organization Coordinator'],
      interests: focusAreas,
      bio: `Coordinator at ${organizationName.trim()}`,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    writeStore(STORAGE_KEYS.users, users);

    const orgs = readStore(STORAGE_KEYS.organizations, SEED_ORGANIZATIONS);
    const newOrg = {
      id: uid('org'),
      ownerId: newUser.id,
      name: organizationName.trim(),
      tagline: tagline.trim() || 'Creating lasting community impact together.',
      description: description.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      location: location.trim(),
      website: website.trim(),
      focusAreas,
      verified: true,
      createdAt: new Date().toISOString(),
    };
    orgs.push(newOrg);
    writeStore(STORAGE_KEYS.organizations, orgs);
    localStorage.setItem(STORAGE_KEYS.session, newUser.id);

    this._addNotification(
      newUser.id,
      'Organization Registered',
      `${newOrg.name} is live on Voluntra. Publish your first volunteering opportunity!`
    );

    return sanitizeUser(newUser);
  },

  async updateUserProfile(userId, updates) {
    ensureSeedData();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: updates.fullName,
          phone: updates.phone,
          location: updates.location,
          skills: updates.skills,
          interests: updates.interests,
          bio: updates.bio,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);
      if (error) throw new Error(error.message);
      return await this.getSessionUser();
    }

    const users = readStore(STORAGE_KEYS.users, SEED_USERS);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found.');
    users[idx] = {
      ...users[idx],
      fullName: updates.fullName ?? users[idx].fullName,
      phone: updates.phone ?? users[idx].phone,
      location: updates.location ?? users[idx].location,
      skills: updates.skills ?? users[idx].skills,
      interests: updates.interests ?? users[idx].interests,
      bio: updates.bio ?? users[idx].bio,
    };
    writeStore(STORAGE_KEYS.users, users);
    return sanitizeUser(users[idx]);
  },

  async getOpportunities() {
    ensureSeedData();
    const orgs = await this.getOrganizations();
    const orgMap = Object.fromEntries(orgs.map((o) => [o.id, o]));

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('opportunities')
        .select('*')
        .order('event_date', { ascending: true });
      if (error) throw new Error(error.message);
      return data.map((row) => ({
        id: row.id,
        organizationId: row.organization_id,
        organizationName: orgMap[row.organization_id]?.name || 'Partner Organization',
        organizationVerified: orgMap[row.organization_id]?.verified ?? true,
        title: row.title,
        category: row.category,
        location: row.location,
        date: row.event_date,
        time: row.event_time,
        durationHours: Number(row.duration_hours),
        positionsTotal: row.positions_total,
        positionsAvailable: row.positions_available,
        shortDescription: row.short_description,
        fullDescription: row.full_description,
        requirements: row.requirements || [],
        imageUrl: row.image_url || CATEGORY_META[row.category]?.image,
        featured: row.featured,
        status: row.status,
        createdAt: row.created_at,
      }));
    }

    const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
    return opportunities.map((opp) => ({
      ...opp,
      organizationName: orgMap[opp.organizationId]?.name || 'Partner Organization',
      organizationVerified: orgMap[opp.organizationId]?.verified ?? true,
      imageUrl: opp.imageUrl || CATEGORY_META[opp.category]?.image || assetUrl('images/hero-volunteers.jpg'),
    }));
  },

  async getOrganizations() {
    ensureSeedData();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('organizations').select('*');
      if (error) throw new Error(error.message);
      return data.map((o) => ({
        id: o.id,
        ownerId: o.owner_id,
        name: o.name,
        tagline: o.tagline,
        description: o.description,
        email: o.email,
        phone: o.phone,
        location: o.location,
        website: o.website,
        focusAreas: o.focus_areas || [],
        verified: o.verified,
        createdAt: o.created_at,
      }));
    }
    return readStore(STORAGE_KEYS.organizations, SEED_ORGANIZATIONS);
  },

  async getOrganizationsByOwner(ownerId) {
    const all = await this.getOrganizations();
    return all.filter((o) => o.ownerId === ownerId);
  },

  async createOrganizationForUser(ownerId, orgPayload) {
    ensureSeedData();
    const orgs = readStore(STORAGE_KEYS.organizations, SEED_ORGANIZATIONS);
    const newOrg = {
      id: uid('org'),
      ownerId,
      name: orgPayload.name.trim(),
      tagline: orgPayload.tagline?.trim() || '',
      description: orgPayload.description.trim(),
      email: orgPayload.email.trim(),
      phone: orgPayload.phone?.trim() || '',
      location: orgPayload.location.trim(),
      website: orgPayload.website?.trim() || '',
      focusAreas: orgPayload.focusAreas || [],
      verified: true,
      createdAt: new Date().toISOString(),
    };
    orgs.push(newOrg);
    writeStore(STORAGE_KEYS.organizations, orgs);
    return newOrg;
  },

  async createOpportunity(payload) {
    ensureSeedData();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('opportunities')
        .insert({
          organization_id: payload.organizationId,
          title: payload.title.trim(),
          category: payload.category,
          location: payload.location.trim(),
          event_date: payload.date,
          event_time: payload.time.trim(),
          duration_hours: Number(payload.durationHours) || 3,
          positions_total: Number(payload.positionsTotal),
          positions_available: Number(payload.positionsTotal),
          short_description: payload.shortDescription.trim(),
          full_description: payload.fullDescription.trim(),
          requirements: payload.requirements || [],
          image_url: CATEGORY_META[payload.category]?.image || assetUrl('images/cat-community.jpg'),
          featured: Boolean(payload.featured),
          status: 'open',
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    }

    const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
    const newOpp = {
      id: uid('opp'),
      organizationId: payload.organizationId,
      title: payload.title.trim(),
      category: payload.category,
      location: payload.location.trim(),
      date: payload.date,
      time: payload.time.trim(),
      durationHours: Number(payload.durationHours) || 3,
      positionsTotal: Number(payload.positionsTotal),
      positionsAvailable: Number(payload.positionsTotal),
      shortDescription: payload.shortDescription.trim(),
      fullDescription: payload.fullDescription.trim(),
      requirements: payload.requirements || [],
      imageUrl: CATEGORY_META[payload.category]?.image || assetUrl('images/cat-community.jpg'),
      featured: Boolean(payload.featured),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    opportunities.unshift(newOpp);
    writeStore(STORAGE_KEYS.opportunities, opportunities);
    return newOpp;
  },

  async updateOpportunity(opportunityId, updates) {
    ensureSeedData();
    const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
    const idx = opportunities.findIndex((o) => o.id === opportunityId);
    if (idx === -1) throw new Error('Opportunity not found.');
    const existing = opportunities[idx];
    const nextTotal =
      updates.positionsTotal !== undefined
        ? Number(updates.positionsTotal)
        : existing.positionsTotal;
    const diff = nextTotal - existing.positionsTotal;
    const nextAvailable = Math.max(0, existing.positionsAvailable + diff);

    opportunities[idx] = {
      ...existing,
      ...updates,
      positionsTotal: nextTotal,
      positionsAvailable:
        updates.positionsAvailable !== undefined
          ? Number(updates.positionsAvailable)
          : nextAvailable,
      imageUrl:
        updates.category && updates.category !== existing.category
          ? CATEGORY_META[updates.category]?.image || existing.imageUrl
          : existing.imageUrl,
    };
    writeStore(STORAGE_KEYS.opportunities, opportunities);
    return opportunities[idx];
  },

  async deleteOpportunity(opportunityId) {
    ensureSeedData();
    const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
    const filtered = opportunities.filter((o) => o.id !== opportunityId);
    writeStore(STORAGE_KEYS.opportunities, filtered);

    const applications = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
    writeStore(
      STORAGE_KEYS.applications,
      applications.filter((a) => a.opportunityId !== opportunityId)
    );
  },

  async getApplicationsForVolunteer(volunteerId) {
    ensureSeedData();
    const apps = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
    const opps = await this.getOpportunities();
    const oppMap = Object.fromEntries(opps.map((o) => [o.id, o]));
    return apps
      .filter((a) => a.volunteerId === volunteerId)
      .map((a) => ({
        ...a,
        opportunity: oppMap[a.opportunityId] || null,
      }))
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
  },

  async getApplicationsForOrganizationOwner(ownerId) {
    ensureSeedData();
    const orgs = await this.getOrganizationsByOwner(ownerId);
    const orgIds = new Set(orgs.map((o) => o.id));
    const apps = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
    const users = readStore(STORAGE_KEYS.users, SEED_USERS);
    const userMap = Object.fromEntries(users.map((u) => [u.id, sanitizeUser(u)]));
    const opps = await this.getOpportunities();
    const oppMap = Object.fromEntries(opps.map((o) => [o.id, o]));

    return apps
      .filter((a) => orgIds.has(a.organizationId))
      .map((a) => ({
        ...a,
        volunteer: userMap[a.volunteerId] || null,
        opportunity: oppMap[a.opportunityId] || null,
      }))
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
  },

  async applyToOpportunity({ opportunityId, volunteerId, motivation }) {
    ensureSeedData();
    const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
    const opp = opportunities.find((o) => o.id === opportunityId);
    if (!opp) throw new Error('Opportunity could not be found.');
    if (opp.positionsAvailable <= 0) {
      throw new Error('All volunteer positions for this opportunity are currently filled.');
    }

    const applications = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
    const existing = applications.find(
      (a) =>
        a.opportunityId === opportunityId &&
        a.volunteerId === volunteerId &&
        a.status !== 'cancelled'
    );
    if (existing) {
      throw new Error('You have already applied to this opportunity.');
    }

    const newApp = {
      id: uid('app'),
      opportunityId,
      volunteerId,
      organizationId: opp.organizationId,
      status: 'pending',
      motivation: motivation?.trim() || '',
      hoursLogged: 0,
      appliedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    applications.unshift(newApp);
    writeStore(STORAGE_KEYS.applications, applications);

    // Notify volunteer & organization owner
    this._addNotification(
      volunteerId,
      'Application Submitted',
      `Your application for "${opp.title}" has been sent to the organizer.`
    );

    const orgs = readStore(STORAGE_KEYS.organizations, SEED_ORGANIZATIONS);
    const org = orgs.find((o) => o.id === opp.organizationId);
    if (org) {
      this._addNotification(
        org.ownerId,
        'New Volunteer Application',
        `A volunteer just applied for "${opp.title}". Review it in your dashboard.`
      );
    }

    return newApp;
  },

  async cancelApplication(applicationId, volunteerId) {
    ensureSeedData();
    const applications = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
    const idx = applications.findIndex(
      (a) => a.id === applicationId && a.volunteerId === volunteerId
    );
    if (idx === -1) throw new Error('Application not found.');
    const wasAccepted = applications[idx].status === 'accepted';
    applications[idx] = {
      ...applications[idx],
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    };
    writeStore(STORAGE_KEYS.applications, applications);

    if (wasAccepted) {
      const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
      const oppIdx = opportunities.findIndex((o) => o.id === applications[idx].opportunityId);
      if (oppIdx !== -1) {
        opportunities[oppIdx].positionsAvailable = Math.min(
          opportunities[oppIdx].positionsTotal,
          opportunities[oppIdx].positionsAvailable + 1
        );
        writeStore(STORAGE_KEYS.opportunities, opportunities);
      }

      const activities = readStore(STORAGE_KEYS.activities, SEED_ACTIVITIES);
      writeStore(
        STORAGE_KEYS.activities,
        activities.filter((act) => act.applicationId !== applicationId)
      );
    }

    return applications[idx];
  },

  async updateApplicationStatus(applicationId, nextStatus) {
    ensureSeedData();
    const applications = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
    const idx = applications.findIndex((a) => a.id === applicationId);
    if (idx === -1) throw new Error('Application not found.');

    const prev = applications[idx];
    const opportunities = readStore(STORAGE_KEYS.opportunities, SEED_OPPORTUNITIES);
    const oppIdx = opportunities.findIndex((o) => o.id === prev.opportunityId);
    const opp = oppIdx !== -1 ? opportunities[oppIdx] : null;

    if (nextStatus === 'accepted' && prev.status !== 'accepted' && opp) {
      if (opp.positionsAvailable <= 0) {
        throw new Error('No open volunteer spots remain for this opportunity.');
      }
      opportunities[oppIdx].positionsAvailable -= 1;
      writeStore(STORAGE_KEYS.opportunities, opportunities);

      const activities = readStore(STORAGE_KEYS.activities, SEED_ACTIVITIES);
      if (!activities.some((act) => act.applicationId === applicationId)) {
        activities.unshift({
          id: uid('act'),
          volunteerId: prev.volunteerId,
          opportunityId: opp.id,
          applicationId,
          organizationId: opp.organizationId,
          title: opp.title,
          category: opp.category,
          activityDate: opp.date,
          hoursCompleted: opp.durationHours || 3,
          impactNote: 'Confirmed participation.',
          status: 'upcoming',
          createdAt: new Date().toISOString(),
        });
        writeStore(STORAGE_KEYS.activities, activities);
      }
    }

    if (nextStatus === 'completed' && opp) {
      const activities = readStore(STORAGE_KEYS.activities, SEED_ACTIVITIES);
      const actIdx = activities.findIndex((act) => act.applicationId === applicationId);
      const hours = opp.durationHours || 3;
      if (actIdx !== -1) {
        activities[actIdx].status = 'completed';
        activities[actIdx].hoursCompleted = hours;
        activities[actIdx].impactNote = 'Verified completed shift.';
      } else {
        activities.unshift({
          id: uid('act'),
          volunteerId: prev.volunteerId,
          opportunityId: opp.id,
          applicationId,
          organizationId: opp.organizationId,
          title: opp.title,
          category: opp.category,
          activityDate: opp.date,
          hoursCompleted: hours,
          impactNote: 'Verified completed shift.',
          status: 'completed',
          createdAt: new Date().toISOString(),
        });
      }
      writeStore(STORAGE_KEYS.activities, activities);
      applications[idx].hoursLogged = hours;
    }

    if (nextStatus === 'rejected' && prev.status === 'accepted' && opp) {
      opportunities[oppIdx].positionsAvailable = Math.min(
        opportunities[oppIdx].positionsTotal,
        opportunities[oppIdx].positionsAvailable + 1
      );
      writeStore(STORAGE_KEYS.opportunities, opportunities);
    }

    applications[idx] = {
      ...applications[idx],
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    writeStore(STORAGE_KEYS.applications, applications);

    if (opp) {
      const labelMap = {
        accepted: 'Application Accepted',
        rejected: 'Application Update',
        completed: 'Volunteer Hours Verified',
      };
      const msgMap = {
        accepted: `Great news! Your application for "${opp.title}" was accepted.`,
        rejected: `Your application for "${opp.title}" was not selected this time.`,
        completed: `${opp.durationHours || 3} volunteer hours have been credited for "${opp.title}".`,
      };
      if (labelMap[nextStatus]) {
        this._addNotification(prev.volunteerId, labelMap[nextStatus], msgMap[nextStatus]);
      }
    }

    return applications[idx];
  },

  async getActivitiesForVolunteer(volunteerId) {
    ensureSeedData();
    const activities = readStore(STORAGE_KEYS.activities, SEED_ACTIVITIES);
    const orgs = await this.getOrganizations();
    const orgMap = Object.fromEntries(orgs.map((o) => [o.id, o]));
    return activities
      .filter((a) => a.volunteerId === volunteerId)
      .map((a) => ({
        ...a,
        organizationName: orgMap[a.organizationId]?.name || 'Community Partner',
      }))
      .sort((a, b) => new Date(b.activityDate) - new Date(a.activityDate));
  },

  async markActivityCompleted(activityId, volunteerId) {
    ensureSeedData();
    const activities = readStore(STORAGE_KEYS.activities, SEED_ACTIVITIES);
    const idx = activities.findIndex(
      (a) => a.id === activityId && a.volunteerId === volunteerId
    );
    if (idx === -1) throw new Error('Activity not found.');
    activities[idx].status = 'completed';
    activities[idx].impactNote = 'Completed and logged by volunteer.';
    writeStore(STORAGE_KEYS.activities, activities);

    if (activities[idx].applicationId) {
      const applications = readStore(STORAGE_KEYS.applications, SEED_APPLICATIONS);
      const appIdx = applications.findIndex((a) => a.id === activities[idx].applicationId);
      if (appIdx !== -1) {
        applications[appIdx].status = 'completed';
        applications[appIdx].hoursLogged = activities[idx].hoursCompleted;
        writeStore(STORAGE_KEYS.applications, applications);
      }
    }

    return activities[idx];
  },

  async getNotifications(userId) {
    ensureSeedData();
    const notifications = readStore(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS);
    return notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async markNotificationsRead(userId) {
    ensureSeedData();
    const notifications = readStore(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS);
    const updated = notifications.map((n) =>
      n.userId === userId ? { ...n, read: true } : n
    );
    writeStore(STORAGE_KEYS.notifications, updated);
  },

  async submitContactMessage(payload) {
    ensureSeedData();
    const messages = readStore(STORAGE_KEYS.contactMessages, []);
    const entry = {
      id: uid('msg'),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    messages.unshift(entry);
    writeStore(STORAGE_KEYS.contactMessages, messages);
    return entry;
  },

  _addNotification(userId, title, message) {
    const notifications = readStore(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS);
    notifications.unshift({
      id: uid('notif'),
      userId,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    });
    writeStore(STORAGE_KEYS.notifications, notifications);
  },
};
