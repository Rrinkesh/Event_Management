// Renders either an image or a video element depending on the uploaded banner's type/URL
import { assetUrl, isVideoAsset } from '../lib/assets';

export default function BannerMedia({
  src,
  type,
  className = 'h-full w-full object-cover',
  controls = false,
  autoPlay = true,
  muted = true,
  loop = true,
}) {
  if (!src) return null;
  const resolved = assetUrl(src);

  if (isVideoAsset(src, type)) {
    return (
      <video
        src={resolved}
        className={className}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
      />
    );
  }

  return <img src={resolved} alt="" className={className} />;
}
