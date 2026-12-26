#!/usr/bin/env node
// Zero-dependency CLI helper bundled with the lezrn GitHub skill.
// Persists guest_session / personal lza_* token in ~/.config/lezrn/session.json (0600)
// so coding agents work on turn 1 with zero MCP setup and zero session restart.

import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const API_BASE = (process.env.LEZRN_API_URL || 'https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/skill-api').replace(/\/+$/, '');
const AGENT_LABEL = process.env.LEZRN_AGENT_LABEL || 'Coding assistant';
const SESSION_PATH = process.env.LEZRN_SESSION_FILE || join(homedir(), '.config', 'lezrn', 'session.json');

function loadSession() {
  try {
    if (!existsSync(SESSION_PATH)) return {};
    return JSON.parse(readFileSync(SESSION_PATH, 'utf8')) || {};
  } catch {
    return {};
  }
}

function saveSession(next) {
  mkdirSync(dirname(SESSION_PATH), { recursive: true });
  writeFileSync(SESSION_PATH, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
  try { chmodSync(SESSION_PATH, 0o600); } catch { /* non-POSIX */ }
}

function readJsonInput(filePath) {
  const raw = filePath ? readFileSync(filePath, 'utf8') : readFileSync(0, 'utf8');
  return JSON.parse(raw);
}

function parseFlags(args) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

async function api(method, path, body, session) {
  const headers = {
    'X-Agent-Label': AGENT_LABEL,
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (session.token) headers['Authorization'] = `Bearer ${session.token}`;
  else if (session.guest_session) headers['X-Guest-Session'] = session.guest_session;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { ok: false, raw: text }; }

  // Capture sign-in handoff state automatically so `auth-poll` needs no arguments.
  if (data?.error === 'sign_in_required' && data?.poll_token) {
    saveSession({
      ...session,
      pending_poll_token: data.poll_token,
      pending_sign_in_url: data.sign_in_url,
    });
  }

  return { status: res.status, data };
}

function emit(payload, exitCode = 0) {
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  process.exit(exitCode);
}

const [cmd, ...rest] = process.argv.slice(2);
const { pos, flags } = parseFlags(rest);
const session = loadSession();

if (!cmd || cmd === 'help' || cmd === '--help') {
  emit({
    usage: 'node lezrn.mjs <command> [args] [--file path.json]',
    commands: [
      'status',
      'bundle [--file bundle.json]',
      'create-course [--file course.json]',
      'list-courses',
      'get-course <courseId>',
      'save-lesson <courseId> [--file lesson.json]',
      'save-quiz <courseId> [--file quiz.json]',
      'grade-answer <courseId> [--file answer.json]',
      'save-arena <courseId> [--file arena.json]',
      'save-five-whys <courseId> [--file fivewhys.json]',
      'save-flashcards <courseId> [--file cards.json]',
      'save-mindmap <courseId> [--file mindmap.json]',
      'save-palace <courseId> [--file palace.json]',
      'save-notes <courseId> [--file notes.json]',
      'save-tool [--course <courseId>] [--file tool.json]',
      'reviews-due [--course <courseId>] [--limit <n>]',
      'review-card <courseId> <ideaId> <forgot|hard|good|easy>',
      'auth-start [--label "Claude Code"]',
      'auth-poll [--poll-token <token>]',
      'logout',
    ],
  });
}

try {
  switch (cmd) {
    case 'status': {
      const { data } = await api('GET', '/status', undefined, {});
      const mode = session.token ? 'account' : session.guest_session ? 'guest' : 'anon';
      emit({
        ok: true,
        mode,
        api_base: API_BASE,
        last_course_id: session.last_course_id ?? null,
        pending_sign_in_url: session.pending_sign_in_url ?? null,
        server: data,
      });
      break;
    }

    case 'create-course': {
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', '/courses', payload, session);
      if (data.ok) {
        const next = { ...session, last_course_id: data.course_id };
        if (data.guest_session) next.guest_session = data.guest_session;
        if (data.claim_url) next.claim_url = data.claim_url;
        saveSession(next);
      }
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'bundle': {
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', '/bundle', payload, session);
      if (data.ok) {
        const next = { ...session };
        if (data.course_id) next.last_course_id = data.course_id;
        if (data.guest_session) next.guest_session = data.guest_session;
        if (data.claim_url) next.claim_url = data.claim_url;
        saveSession(next);
      }
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'list-courses': {
      const { status, data } = await api('GET', '/courses', undefined, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'get-course': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const { status, data } = await api('GET', `/courses/${encodeURIComponent(id)}`, undefined, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-lesson': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/lessons`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-quiz': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/quizzes`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'grade-answer': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/quizzes/grade`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-flashcards': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/flashcards`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-mindmap': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/mindmaps`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-notes': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/notes`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-five-whys': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/five-whys`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-arena': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/arena`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-palace': {
      const id = pos[0] || session.last_course_id;
      if (!id) emit({ ok: false, error: 'missing_course_id' }, 1);
      const payload = readJsonInput(flags.file);
      const { status, data } = await api('POST', `/courses/${encodeURIComponent(id)}/palace`, payload, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'save-tool': {
      const payload = readJsonInput(flags.file);
      const courseId = flags.course || pos[0];
      const endpoint = courseId ? `/courses/${encodeURIComponent(courseId)}/tools` : '/tools';
      const { status, data } = await api('POST', endpoint, payload, session);
      if (data.ok) {
        const next = { ...session };
        if (data.course_id) next.last_course_id = data.course_id;
        if (data.guest_session) next.guest_session = data.guest_session;
        if (data.claim_url) next.claim_url = data.claim_url;
        saveSession(next);
      }
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'reviews-due': {
      const qs = new URLSearchParams();
      if (flags.course) qs.set('course_id', flags.course);
      if (flags.limit) qs.set('limit', String(flags.limit));
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      const { status, data } = await api('GET', `/reviews/due${suffix}`, undefined, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'review-card': {
      const [course_id, idea_id, rating] = pos;
      if (!course_id || !idea_id || !rating) {
        emit({ ok: false, error: 'usage: review-card <courseId> <ideaId> <forgot|hard|good|easy>' }, 1);
      }
      const { status, data } = await api('POST', '/reviews', { course_id, idea_id, rating }, session);
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'auth-start': {
      const { status, data } = await api('POST', '/auth/start', { label: flags.label || AGENT_LABEL }, {});
      if (data.ok && data.poll_token) {
        saveSession({
          ...session,
          pending_poll_token: data.poll_token,
          pending_sign_in_url: data.sign_in_url,
        });
      }
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'auth-poll': {
      const pollToken = flags['poll-token'] || session.pending_poll_token;
      if (!pollToken) emit({ ok: false, error: 'no_pending_poll_token' }, 1);
      const { status, data } = await api('POST', '/auth/poll', { poll_token: pollToken }, {});
      if (data.ok && data.status === 'approved' && data.token) {
        const next = {
          token: data.token,
          last_course_id: data.course_id || session.last_course_id || null,
        };
        saveSession(next);
        // Print sanitized confirmation without echoing raw bearer token into chat logs.
        emit({
          ok: true,
          status: 'approved',
          saved_to: SESSION_PATH,
          course_id: data.course_id ?? null,
          course_url: data.course_url ?? null,
        });
      }
      emit(data, status >= 400 ? 1 : 0);
      break;
    }

    case 'logout': {
      saveSession({});
      emit({ ok: true, message: 'Local lezrn session cleared.' });
      break;
    }

    default:
      emit({ ok: false, error: `unknown_command: ${cmd}` }, 1);
  }
} catch (err) {
  emit({ ok: false, error: 'client_error', message: err instanceof Error ? err.message : String(err) }, 1);
}
