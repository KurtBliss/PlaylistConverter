import search from "./_collapsedApi/spotify/search.js"
import track from "./_collapsedApi/spotify/track.js"
import playlist from "./_collapsedApi/spotify/playlist.js"
import createPlaylist from "./_collapsedApi/spotify/create-playlist.js"
import addItems from "./_collapsedApi/spotify/add-playlist-items.js"

const handlers: Record<string, { fetch: (req: Request) => Promise<Response> }> = {
  search,
  track,
  playlist,
  "create-playlist": createPlaylist,
  "add-playlist-items": addItems,
}

export default {
  async fetch(request: Request) {
    const action = new URL(request.url).searchParams.get("action")
    const handler = action && handlers[action]
    if (!handler) {
      return Response.json({ ok: false, error: "Unknown action" }, { status: 400 })
    }
    return handler.fetch(request)
  },
}