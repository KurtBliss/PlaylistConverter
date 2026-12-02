export default {
    async fetch(request: Request) {

        const client_id = process.env.VERCEL_SPOTIFY_CLIENT
        if (!client_id) {
            return new Response("Missing VERCEL_SPOTIFY_CLIENT", { status: 500 });
        }
        const redirect_uri = `${new URL(request.url).origin}/api/auth/spotify/callback`;

        const params = new URLSearchParams({
            client_id: client_id!,
            redirect_uri,
            response_type: "code",
            scope: "playlist-read-private playlist-read-collaborative playlist-modify-private playlist-modify-public",
            show_dialog: "true"
        })

        return Response.redirect(`https://accounts.spotify.com/authorize?${params}`)

    }
}