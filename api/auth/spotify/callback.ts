export default {
    async fetch(request: Request) {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get("code");
        // const state = searchParams.get("state");
        console.log("code", code);


        const redirect_uri = `${new URL(request.url).origin}/api/auth/spotify/callback`;
        const client_id = process.env.VERCEL_SPOTIFY_CLIENT
        const client_secret = process.env.VERCEL_SPOTIFY_SECRET

        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Authorization": "Basic " + btoa(`${client_id}:${client_secret}`)
            },
            body: new URLSearchParams({
                code: code!,
                redirect_uri,
                grant_type: "authorization_code",
            }),
        });

        const data = await response.json() as {
            access_token: string,
            expires_in: number,
            refresh_token: string
        }

        const headers = new Headers();

        const parts = [
            `spotify_access_token=${data.access_token}`,
            "HttpOnly",
            "Secure",
            "SameSite=Lax",
            "Path=/",
            `Max-Age=${data.expires_in}`,
        ];
        headers.append("Set-Cookie", parts.join("; "));

        if (data.refresh_token) {
            const refreshParts = [
                `spotify_refresh_token=${data.refresh_token}`,
                "HttpOnly",
                "Secure",
                "SameSite=Lax",
                "Path=/",
                // `Max-Age=${data.refresh_token_expires_in}`,
            ];
            headers.append("Set-Cookie", refreshParts.join("; "));
        }

        headers.set("Location", "/");
        return new Response(null, { status: 302, headers });

    }
}