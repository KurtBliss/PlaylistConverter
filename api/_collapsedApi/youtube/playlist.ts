import { findTrackDetails } from "../../_lib/google.js";

interface YoutubePlaylist {
    items: {
        snippet: {
            title: string,
            channelTitle: string,
            videoOwnerChannelTitle: string,
            playlistId: string,
            position: string,
            resourceId: {
                kind: string,
                videoId: string
            }
        }
    }[]
}

interface YoutubePlaylistDetails {
    items: {
        snippet: {
            title: string
        }
    }[]
}

export default {
    async fetch(request: Request) {

        // get playlist tracks
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");
        if (!id) {
            return Response.json({ ok: false, error: "Missing playlist ID" });
        }

        const params = new URLSearchParams({
            part: "snippet",
            playlistId: id,
            maxResults: "50",
            key: process.env.VERCEL_YOUTUBE_API_KEY as string,
        })

        const playlistRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`)
        const playlistData = await playlistRes.json() as YoutubePlaylist

        const tracks = [] as {
            track: string,
            artist: string,
            album?: string,
            url: string
            videoId: string
        }[]

        for (const item of playlistData.items) {
            const trackDetails = findTrackDetails(item.snippet.title, item.snippet.videoOwnerChannelTitle, [])
            tracks.push({
                track: trackDetails.foundTrack,
                artist: trackDetails.foundArtist,
                album: "",
                url: `https://music.youtube.com/watch?v=${item.snippet.resourceId.videoId}`,
                videoId: item.snippet.resourceId.videoId
            })
        }

        // get playlist name
        const detailsParams = new URLSearchParams({
            part: "snippet",
            id: id,
            maxResults: "1",
            key: process.env.VERCEL_YOUTUBE_API_KEY as string,
        })

        const detailsRes = await fetch(`https://www.googleapis.com/youtube/v3/playlists?${detailsParams}`)
        const detailsData = await detailsRes.json() as YoutubePlaylistDetails

        console.log("detailsData", detailsData)
        
        return Response.json({ok: true, title: detailsData.items[0].snippet.title, tracks});
    }
}