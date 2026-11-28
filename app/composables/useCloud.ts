import type { MatchRecord } from './useHistory'
import type { Settings } from './useSettings'

type FirebaseMods = {
  auth: typeof import('firebase/auth')
  store: typeof import('firebase/firestore')
  authInstance: import('firebase/auth').Auth
  db: import('firebase/firestore').Firestore
}

export interface CloudUser {
  uid: string
  name: string
  email: string
  photo: string
}

const state = reactive({
  configured: false,
  ready: false,
  user: null as CloudUser | null,
  syncing: false,
  lastSync: 0,
  error: '',
})

const remembered = () => {
  try {
    return localStorage.getItem('sudoku:cloud') === '1'
  } catch {
    return false
  }
}

let mods: FirebaseMods | null = null
let loading: Promise<FirebaseMods | null> | null = null
let pushTimer: ReturnType<typeof setTimeout> | null = null
let applying = false

function config() {
  const c = useRuntimeConfig().public.firebase as Record<string, string>
  return c?.apiKey && c?.projectId && c?.appId ? c : null
}

async function load() {
  if (mods) return mods
  if (loading) return loading
  const cfg = config()
  if (!cfg) return null
  loading = (async () => {
    const [{ initializeApp }, auth, store] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')])
    const app = initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain || `${cfg.projectId}.firebaseapp.com`, projectId: cfg.projectId, appId: cfg.appId })
    const authInstance = auth.getAuth(app)
    authInstance.languageCode = 'pt-BR'
    const db = store.getFirestore(app)
    mods = { auth, store, authInstance, db }
    auth.onAuthStateChanged(authInstance, async (u) => {
      state.ready = true
      if (!u) {
        state.user = null
        try {
          localStorage.removeItem('sudoku:cloud')
        } catch {}
        return
      }
      state.user = { uid: u.uid, name: u.displayName || u.email || 'Jogador', email: u.email || '', photo: u.photoURL || '' }
      try {
        localStorage.setItem('sudoku:cloud', '1')
        localStorage.setItem('sudoku:cloudName', JSON.stringify(state.user.name))
      } catch {}
      await sync()
    })
    auth.getRedirectResult(authInstance).catch((e) => (state.error = message(e)))
    return mods
  })().catch((e) => {
    state.error = message(e)
    loading = null
    return null
  })
  return loading
}

function message(e: unknown) {
  const code = (e as { code?: string })?.code ?? ''
  if (code.includes('popup-closed') || code.includes('cancelled-popup')) return ''
  if (code.includes('network')) return 'Sem conexão. Tente novamente quando estiver online.'
  if (code.includes('unauthorized-domain')) return 'Este endereço ainda não foi autorizado no Firebase.'
  return 'Não foi possível concluir. Tente novamente.'
}

function mergeHistory(a: MatchRecord[], b: MatchRecord[]) {
  const map = new Map<string, MatchRecord>()
  for (const r of [...a, ...b]) map.set(`${r.id}:${r.finishedAt}`, r)
  return [...map.values()].sort((x, y) => x.finishedAt - y.finishedAt)
}

function snapshot() {
  const history = useHistory()
  const settings = useSettings()
  const lessons = persisted<string[]>('sudoku:lessons', () => [])
  const firstSeen = persisted<string>('sudoku:firstSeen', () => dateKey())
  const settingsAt = persisted<number>('sudoku:settingsAt', () => 0)
  return { history, settings, lessons, firstSeen, settingsAt }
}

async function sync() {
  const m = await load()
  if (!m || !state.user || !navigator.onLine) return
  state.syncing = true
  state.error = ''
  try {
    const { history, settings, lessons, firstSeen, settingsAt } = snapshot()
    const ref = m.store.doc(m.db, 'users', state.user.uid)
    const snap = await m.store.getDoc(ref)
    const remote = snap.exists() ? (snap.data() as { history?: MatchRecord[]; settings?: Settings; settingsAt?: number; lessons?: string[]; firstSeen?: string }) : {}
    applying = true
    history.value = mergeHistory(history.value, remote.history ?? [])
    lessons.value = [...new Set([...lessons.value, ...(remote.lessons ?? [])])]
    if (remote.firstSeen && remote.firstSeen < firstSeen.value) firstSeen.value = remote.firstSeen
    if (remote.settings && (remote.settingsAt ?? 0) > settingsAt.value) {
      settings.value = { ...settings.value, ...remote.settings }
      settingsAt.value = remote.settingsAt ?? Date.now()
    }
    await nextTick()
    applying = false
    await m.store.setDoc(ref, {
      name: state.user.name,
      history: history.value,
      settings: settings.value,
      settingsAt: settingsAt.value || Date.now(),
      lessons: lessons.value,
      firstSeen: firstSeen.value,
      updatedAt: Date.now(),
    })
    state.lastSync = Date.now()
  } catch (e) {
    state.error = message(e)
  } finally {
    applying = false
    state.syncing = false
  }
}

function schedule() {
  if (applying || !state.user) return
  if (pushTimer) clearTimeout(pushTimer)
  pushTimer = setTimeout(() => sync(), 4000)
}

export function startCloud() {
  state.configured = !!config()
  if (!state.configured) return
  try {
    const name = localStorage.getItem('sudoku:cloudName')
    if (remembered() && name) state.user = { uid: '', name: JSON.parse(name), email: '', photo: '' }
  } catch {}
  const { history, settings, lessons, settingsAt } = snapshot()
  watch(history, schedule, { deep: true })
  watch(lessons, schedule, { deep: true })
  watch(
    settings,
    () => {
      if (applying) return
      settingsAt.value = Date.now()
      schedule()
    },
    { deep: true },
  )
  window.addEventListener('online', () => state.user && sync())
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && state.user?.uid && Date.now() - state.lastSync > 60000 && sync())
  if (remembered()) load()
}

async function signIn() {
  state.error = ''
  const m = mods ?? (await load())
  if (!m) {
    state.error = 'Não foi possível carregar o login. Verifique a conexão.'
    return
  }
  const provider = new m.auth.GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    await m.auth.signInWithPopup(m.authInstance, provider)
  } catch (e) {
    const code = (e as { code?: string })?.code ?? ''
    if (code.includes('popup-blocked') || code.includes('operation-not-supported')) {
      await m.auth.signInWithRedirect(m.authInstance, provider)
      return
    }
    state.error = message(e)
  }
}

async function signOut() {
  const m = await load()
  if (pushTimer) clearTimeout(pushTimer)
  if (state.user?.uid) await sync()
  if (m) await m.auth.signOut(m.authInstance)
  state.user = null
  try {
    localStorage.removeItem('sudoku:cloud')
    localStorage.removeItem('sudoku:cloudName')
  } catch {}
}

async function deleteCloud() {
  const m = await load()
  if (!m || !state.user?.uid) return
  try {
    await m.store.deleteDoc(m.store.doc(m.db, 'users', state.user.uid))
    await signOut()
  } catch (e) {
    state.error = message(e)
  }
}

export function useCloud() {
  return { state, signIn, signOut, sync, deleteCloud, prepare: () => (state.configured ? load() : null) }
}
