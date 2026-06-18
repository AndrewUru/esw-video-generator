import { forwardRef } from "react";
import { cx } from "@/lib/classnames";

interface VideoPlayerProps {
  src: string;
  title: string;
  className?: string;
}

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(
  function VideoPlayer({ src, title, className }, ref) {
    return (
      <video
        ref={ref}
        className={cx(
          "h-full max-h-full w-full max-w-full rounded-lg bg-black object-contain",
          className,
        )}
        controls
        playsInline
        preload="metadata"
        title={title}
      >
        <source src={src} type="video/mp4" />
      </video>
    );
  },
);
