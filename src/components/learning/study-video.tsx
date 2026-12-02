import { useState, type CSSProperties, type ReactNode } from "react";

import { Play, VideoOff } from "lucide-react";

import { cn } from "@/lib/utils";

import { isSafeUrl, useAuthoringWarning } from "./authoring";
import { AuthoringError } from "./shared-parts";
import { StudyAccordion } from "./study-accordion";

export interface StudyVideoTrack {
  /** WebVTT file address. */
  src: string;
  /** BCP 47 language tag, for example "en". */
  srcLang: string;
  /** Name shown in the player's caption menu. */
  label: string;
  kind?: "subtitles" | "captions" | "descriptions" | "chapters";
  default?: boolean;
}

interface StudyVideoSharedProps {
  /** Short name of the video; also used as its accessible name. */
  title: string;
  caption?: ReactNode;
  /** Text transcript, shown behind a "Show transcript" control. */
  transcript?: ReactNode;
  /** Width / height, for example "16/9" (default) or "4/3". */
  aspectRatio?: string;
  className?: string;
}

export interface StudyVideoNativeProps extends StudyVideoSharedProps {
  /** Local or otherwise trusted video file address. */
  src: string;
  poster?: string;
  tracks?: readonly StudyVideoTrack[];
  preload?: "metadata" | "none";
  provider?: never;
}

export type StudyVideoProvider = "youtube" | "vimeo";

export interface StudyVideoEmbedProps extends StudyVideoSharedProps {
  provider: StudyVideoProvider;
  /** The provider's video identifier, not a full URL. */
  videoId: string;
  src?: never;
}

export type StudyVideoProps = StudyVideoNativeProps | StudyVideoEmbedProps;

// Only these providers can be embedded. The address is built here from a
// validated identifier; authors cannot supply an arbitrary iframe URL.
const EMBED_PROVIDERS: Record<
  StudyVideoProvider,
  { name: string; idPattern: RegExp; url: (id: string) => string }
> = {
  youtube: {
    name: "YouTube",
    idPattern: /^[A-Za-z0-9_-]{11}$/,
    url: (id) => `https://www.youtube-nocookie.com/embed/${id}`,
  },
  vimeo: {
    name: "Vimeo",
    idPattern: /^\d{6,12}$/,
    url: (id) => `https://player.vimeo.com/video/${id}?dnt=1`,
  },
};

const RATIO_PATTERN = /^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/;

function resolveAspectRatio(value: string | undefined): string {
  const match = value ? RATIO_PATTERN.exec(value) : null;

  return match && Number(match[1]) > 0 && Number(match[2]) > 0
    ? `${match[1]} / ${match[2]}`
    : "16 / 9";
}

/** Responsive video: a local file with native controls, or an opt-in embed. */
export function StudyVideo(props: StudyVideoProps) {
  const { title, caption, transcript, aspectRatio, className } = props;

  // Remember which file failed so a new `src` gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [embedLoaded, setEmbedLoaded] = useState(false);

  const isEmbed = props.provider !== undefined;
  const provider = isEmbed ? EMBED_PROVIDERS[props.provider] : undefined;

  const safeSrc = isEmbed || isSafeUrl(props.src, "media");

  useAuthoringWarning(
    "StudyVideo",
    safeSrc ? null : `Blocked an unsupported video address: ${String(props.src)}`,
  );

  if (isEmbed && (!provider || !provider.idPattern.test(props.videoId))) {
    return (
      <AuthoringError
        component="StudyVideo"
        message={
          provider
            ? `"${String(props.videoId)}" is not a valid ${provider.name} video id.`
            : `"${String(props.provider)}" is not a supported video provider.`
        }
      />
    );
  }

  const frameStyle: CSSProperties = {
    aspectRatio: resolveAspectRatio(aspectRatio),
  };

  let player: ReactNode;

  if (isEmbed && provider) {
    player = embedLoaded ? (
      <iframe
        className="study-video-media"
        src={provider.url(props.videoId)}
        title={title}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    ) : (
      <div className="study-video-consent">
        <p>
          This video is hosted by {provider.name}. Loading it connects your
          browser to {provider.name}, which may collect usage data.
        </p>

        <button
          type="button"
          className="study-video-load"
          onClick={() => setEmbedLoaded(true)}
        >
          <Play className="size-4 shrink-0" aria-hidden="true" />
          Load video from {provider.name}
        </button>
      </div>
    );
  } else if (!isEmbed && safeSrc && failedSrc !== props.src) {
    const tracks = (props.tracks ?? []).filter((track) =>
      isSafeUrl(track.src, "media"),
    );

    player = (
      <video
        className="study-video-media"
        src={props.src}
        poster={
          props.poster && isSafeUrl(props.poster, "media")
            ? props.poster
            : undefined
        }
        controls
        playsInline
        preload={props.preload ?? "metadata"}
        aria-label={title}
        onError={() => setFailedSrc(props.src)}
      >
        {tracks.map((track) => (
          <track
            key={`${track.kind ?? "subtitles"}:${track.srcLang}:${track.src}`}
            src={track.src}
            srcLang={track.srcLang}
            label={track.label}
            kind={track.kind ?? "subtitles"}
            default={track.default}
          />
        ))}
      </video>
    );
  } else {
    player = (
      <div className="study-video-fallback">
        <VideoOff className="size-6 shrink-0" aria-hidden="true" />

        <strong>Video unavailable</strong>

        <span>The video file could not be loaded.</span>
      </div>
    );
  }

  return (
    <figure className={cn("study-video", className)}>
      <div className="study-video-frame" style={frameStyle}>
        {player}
      </div>

      <figcaption className="study-video-caption">
        <strong>{title}</strong>

        {caption && <span>{caption}</span>}
      </figcaption>

      {transcript !== undefined && transcript !== null && (
        <StudyAccordion
          question="Transcript"
          showLabel="Show transcript"
          hideLabel="Hide transcript"
          showAnswerLabel={false}
        >
          {transcript}
        </StudyAccordion>
      )}
    </figure>
  );
}
