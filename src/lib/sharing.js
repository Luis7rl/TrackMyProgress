import { supabase } from './supabaseClient'

const ERROR_MESSAGES = {
  user_not_found: 'No existe ningún usuario con ese nombre.',
  self: 'No puedes compartir contigo mismo.',
  forbidden: 'No tienes acceso al progreso de esta cuenta.',
  unauthorized: 'Inicia sesión de nuevo.',
}

function friendlyError(error) {
  const key = Object.keys(ERROR_MESSAGES).find((k) => error.message?.includes(k))
  return new Error(key ? ERROR_MESSAGES[key] : error.message)
}

async function call(fn, args) {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw friendlyError(error)
  return data
}

export function grantAccess(username) {
  return call('grant_progress_access', { p_username: username })
}

export function listViewers() {
  return call('list_progress_viewers')
}

export function listSharedWithMe() {
  return call('list_shared_with_me')
}

export function fetchSharedProgress(ownerId) {
  return call('get_shared_progress', { p_owner: ownerId })
}

export async function revokeAccess(ownerId, viewerId) {
  const { error } = await supabase
    .from('profile_access')
    .delete()
    .eq('owner_id', ownerId)
    .eq('viewer_id', viewerId)
  if (error) throw error
}
