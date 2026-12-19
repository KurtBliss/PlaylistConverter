import search from "./_collapsedApi/youtube/search.js"
import track from "./_collapsedApi/youtube/track.js"
import playlist from "./_collapsedApi/youtube/playlist.js"
import createPlaylist from "./_collapsedApi/youtube/create-playlist.js"
import addPlaylistItem from "./_collapsedApi/youtube/add-playlist-item.js"

const handlers: Record<string, { fetch: (req: Request) => Promise<Response> }> = {
  search,
  track,
  playlist,
  "create-playlist": createPlaylist,
  "add-playlist-item": addPlaylistItem,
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