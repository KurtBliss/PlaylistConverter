interface CreatePlaylistResponse {
    href: string,
    id: string,
    name: string,
    public: boolean,
    external_urls: {
        spotify: string
    }
}

export default {
    async fetch(request: Request) {
        if (request.method !== "POST") {
            return new Response("Method not allowed", { status: 405 });
        }

        const body = await request.json() as { title: string, description: string; };
        const { title, description } = body;

        const cookie = request.headers.get("cookie") || "";
        const match = cookie.match(/spotify_access_token=([^;]+)/);
        const accessToken = match?.[1];

        if (!accessToken) {
            return new Response("Unauthorized", { status: 401 });
        }

        console.log("title", title)
        console.log("description", description)

        // Create a Spotify playlist using the access token
        const createPlaylistRes = await fetch("https://api.spotify.com/v1/me/playlists", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: title,
                description: description,
                public: true
                
            })
        });

        if (!createPlaylistRes.ok) {
            const errText = await createPlaylistRes.text();
            console.error("Spotify create playlist error:", createPlaylistRes.status, errText);
            return new Response(
                JSON.stringify({ ok: false, error: errText }),
                { status: 500, headers: { "Content-Type": "application/json" } }
            );
        }
        const createPlaylistData = await createPlaylistRes.json() as CreatePlaylistResponse;
        console.log('createPlaylistData:', createPlaylistData);
        // const playlistId = createPlaylistData.id;

        // Example response
        return new Response(JSON.stringify({ 
            ok: true, 
            playlistId: createPlaylistData.id,
            title: createPlaylistData.name,
            url: `https://open.spotify.com/playlist/${createPlaylistData.id}`
        }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }
}