import { type SubmitEvent, useEffect, useState } from "react"
import { useTrackSearch } from "../hooks/useTrackSearch"
import type { ConversionResult, TrackInfo, PlaylistInfo } from "../../shared/conversion"


export function TrackForm() {
    const { url, setUrl, result, loading, error, search } = useTrackSearch()
    const { url: sharedUrl, auto } = useUrlParams()
    let checkedForShared = false
    useEffect(() => {
        if (checkedForShared) return
        checkedForShared = true
        if (sharedUrl) {
            setUrl(sharedUrl)
            if (auto) {
                search(sharedUrl)
            }
        }
    }, [sharedUrl, auto])

    function handleSubmit(e: SubmitEvent) {
        e.preventDefault()
        search(url)        
    }

    return <form onSubmit={handleSubmit}>
        <input type="text" 
            placeholder="Paste URL" 
            value={url} 
            onChange={(e) => setUrl(e.target.value)} 
        />
        <button disabled={loading}>Submit</button>
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
        {result.map((r : ConversionResult) => {
            if (r.type == "playlist")
                return PlaylistResult(r)
            else if (r.type == "track")
                return TrackResult(r)
        })}
        <div><a href="/api/auth/google/login">Connect YouTube</a></div>
        <div><a href="/api/auth/spotify/login">Connect Spotify</a></div>
    </form>
}

type TrackPair = {
  input: TrackInfo
  output: TrackInfo
}

function PlaylistResult(r: ConversionResult) {
    const tracks : TrackPair[] = 
        r.type == "playlist" && r.tracks ? r.tracks as TrackPair[] : []

    const TracksRender = r.type == "playlist" && r.tracks ? <>
        {tracks.map((t : TrackPair) => {
            return <>
                <h3>Playlist Track</h3>
                <p>input: {TrackInfo(t.input)}</p>
                <p>output: {t.output ? TrackInfo(t.output) : "N/A"}</p>
            </>
        })}
    </> : <></>

    if (r.output) {
        return <div>
            <h1>Playlist</h1>
            <div>input: {PlaylistInfo(r.input)} </div>
            <div>output: {PlaylistInfo(r.output)} </div>
            {TracksRender}
        </div>
    } else {
        return <div>
            <h1>Playlist</h1>
            <div>input: {PlaylistInfo(r.input)}</div>
            <div>output: N/A</div>
            {TracksRender}
        </div>
    }
}

function PlaylistInfo(playlist: PlaylistInfo) {
    return <div>
        <a href={playlist.url}> {playlist.platform} : {playlist.title ?? "Unkown Playlist"} </a>
        <ShareButton title="share" text={playlist.title as string} url={playlist.url as string}></ShareButton>
    </div>
}

function TrackResult(r: ConversionResult) {
    if (r.output) {
        return <div>
            <h1>Track</h1>
            <div>input: {TrackInfo(r.input)}</div>
            <div>output: {TrackInfo(r.output)}</div>
        </div>
    } else {
        return <div>
            <h1>Track</h1>
            <div>input: {TrackInfo(r.input)}</div>
            <div>output: N/A</div>
        </div>
    }
}

function TrackInfo(track: TrackInfo) {
    return <div>
        <a href={track.url}>{track.platform} : {track.artist ?? "Unkown Artist"} - {track.track ?? "Unkown Track"}</a>
        <ShareButton title="share" text={track.track as string} url={track.url as string}></ShareButton>
    </div>
    
    
}

function useUrlParams() {
  const [params, setParams] = useState<{ url: string | null; auto: boolean }>({
    url: null,
    auto: false,
  })

  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    const url = search.get("url")
    const auto = search.get("auto")

    setParams({
      url,
      auto: auto === "1" || auto === "true",
    })
  }, [])

  return params
}



type ShareData = {
  title: string;
  text: string;
  url: string;
};

export async function share(data: ShareData) {
  if (!navigator.share) {
    throw new Error("Web Share API not supported");
  }
  await navigator.share(data);
}

// Usage in a component
function ShareButton({ title, text, url }: ShareData) {
  return (
    <button onClick={() => share({ title, text, url })} type="button">
      Share
    </button>
  );
}