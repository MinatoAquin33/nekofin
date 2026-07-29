import type {
  ExpoMpvViewProps,
  ExpoMpvViewRef,
  HdrStateChangeEvent,
  PlaybackState,
} from 'expo-mpv';
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

export type { HdrStateChangeEvent, PlaybackState, TrackInfo } from 'expo-mpv';

function bufferedPosition(video: HTMLVideoElement) {
  if (video.buffered.length === 0) return 0;
  return video.buffered.end(video.buffered.length - 1);
}

export const ExpoMpvView = forwardRef<ExpoMpvViewRef, ExpoMpvViewProps>(function ExpoMpvView(
  {
    source,
    paused = false,
    speed = 1,
    volume = 100,
    muted = false,
    loop = false,
    style,
    onPlaybackStateChange,
    onProgress,
    onLoad,
    onError,
    onEnd,
    onBuffer,
    onSeek,
    onVolumeChange,
    onHdrStateChange,
  },
  ref,
) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [objectFit, setObjectFit] = useState<'contain' | 'cover' | 'fill'>('contain');
  const [aspectRatio, setAspectRatio] = useState<string | undefined>();

  const emitState = (state: PlaybackState, isPlaying: boolean) =>
    onPlaybackStateChange?.({ nativeEvent: { state, isPlaying } });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, volume / 100));
    video.muted = muted;
  }, [muted, volume]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) video.pause();
    else void video.play().catch(() => undefined);
  }, [paused, source]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const timer = window.setInterval(() => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const buffered = bufferedPosition(video);
      onProgress?.({
        nativeEvent: {
          position: video.currentTime || 0,
          duration,
          bufferedDuration: Math.max(0, buffered - (video.currentTime || 0)),
          bufferedPosition: buffered,
          bufferRate: 0,
          bufferingPercent: video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA ? 100 : 0,
        },
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [onProgress, source]);

  useImperativeHandle(
    ref,
    () => ({
      play: async () => {
        await videoRef.current?.play();
      },
      pause: async () => videoRef.current?.pause(),
      togglePlay: async () => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) await video.play();
        else video.pause();
      },
      stop: async () => {
        const video = videoRef.current;
        if (!video) return;
        video.pause();
        video.currentTime = 0;
      },
      seekTo: async (position) => {
        const video = videoRef.current;
        if (!video || !Number.isFinite(position)) return;
        video.currentTime = position;
      },
      seekBy: async (offset) => {
        const video = videoRef.current;
        if (!video || !Number.isFinite(offset)) return;
        video.currentTime = Math.max(0, video.currentTime + offset);
      },
      setSpeed: async (nextSpeed) => {
        if (videoRef.current) videoRef.current.playbackRate = nextSpeed;
      },
      setVolume: async (nextVolume) => {
        if (videoRef.current) videoRef.current.volume = Math.max(0, Math.min(1, nextVolume / 100));
      },
      setMuted: async (nextMuted) => {
        if (videoRef.current) videoRef.current.muted = nextMuted;
      },
      setSubtitleTrack: async (trackId) => {
        const tracks = videoRef.current?.textTracks;
        if (!tracks) return;
        for (let index = 0; index < tracks.length; index += 1) {
          tracks[index].mode = index + 1 === trackId ? 'showing' : 'disabled';
        }
      },
      setAudioTrack: async () => undefined,
      addSubtitle: async (path, flag = 'select', title, lang) => {
        const video = videoRef.current;
        if (!video) return;
        const track = document.createElement('track');
        track.kind = 'subtitles';
        track.src = path;
        track.label = title || lang || 'Subtitle';
        track.srclang = lang || 'und';
        track.default = flag === 'select';
        video.appendChild(track);
      },
      removeSubtitle: async (trackId) => {
        const video = videoRef.current;
        const track = video?.querySelectorAll('track')[trackId - 1];
        track?.remove();
      },
      addAudio: async () => undefined,
      removeAudio: async () => undefined,
      reloadSubtitles: async () => undefined,
      setSubtitleDelay: async () => undefined,
      setPropertyString: async (name, value) => {
        if (name === 'panscan') setObjectFit(value === '1' ? 'cover' : 'contain');
        if (name === 'video-aspect-override') {
          setAspectRatio(value === '-1' ? undefined : value.replace(':', ' / '));
        }
      },
      getPlaybackInfo: async () => {
        const video = videoRef.current;
        return {
          position: video?.currentTime || 0,
          duration: video && Number.isFinite(video.duration) ? video.duration : 0,
          isPlaying: Boolean(video && !video.paused),
          speed: video?.playbackRate || 1,
          volume: (video?.volume || 0) * 100,
          muted: video?.muted || false,
        };
      },
      getTrackList: async () => {
        const tracks = videoRef.current?.textTracks;
        if (!tracks) return [];
        return Array.from(tracks).map((track, index) => ({
          id: index + 1,
          type: 'sub',
          title: track.label || `Subtitle ${index + 1}`,
          lang: track.language || '',
          codec: 'webvtt',
          selected: track.mode === 'showing',
          isDefault: false,
          isExternal: true,
        }));
      },
      getCurrentTrackIds: async () => {
        const tracks = videoRef.current?.textTracks;
        let sid = 0;
        if (tracks) {
          for (let index = 0; index < tracks.length; index += 1) {
            if (tracks[index].mode === 'showing') sid = index + 1;
          }
        }
        return { vid: 1, aid: 1, sid };
      },
      getMediaInfo: async () => ({
        hwdec: 'browser',
        hwdecCurrent: 'browser',
        videoCodec: '',
        audioCodec: '',
        width: videoRef.current?.videoWidth || 0,
        height: videoRef.current?.videoHeight || 0,
        fps: 0,
        videoBitrate: 0,
        audioBitrate: 0,
        pixelFormat: '',
        colorspace: '',
        isHdr: false,
        hdrFormat: '',
      }),
    }),
    [],
  );

  const flattenedStyle = StyleSheet.flatten(style) as React.CSSProperties;

  return React.createElement('video', {
    ref: videoRef,
    src: source,
    autoPlay: !paused,
    loop,
    playsInline: true,
    style: { ...flattenedStyle, objectFit, aspectRatio, backgroundColor: '#000' },
    onLoadedMetadata: () => {
      const video = videoRef.current;
      if (!video) return;
      onLoad?.({
        nativeEvent: {
          duration: video.duration || 0,
          width: video.videoWidth,
          height: video.videoHeight,
        },
      });
      onHdrStateChange?.({
        nativeEvent: {
          isHdr: false,
          hdrActive: false,
          sigPeak: 1,
          hdrFormat: '',
        } as HdrStateChangeEvent,
      });
    },
    onPlay: () => emitState('playing', true),
    onPause: () => emitState('paused', false),
    onWaiting: () => {
      onBuffer?.({ nativeEvent: { isBuffering: true } });
      emitState('buffering', true);
    },
    onPlaying: () => {
      onBuffer?.({ nativeEvent: { isBuffering: false } });
      emitState('playing', true);
    },
    onSeeked: () => onSeek?.({ nativeEvent: {} }),
    onVolumeChange: () => {
      const video = videoRef.current;
      if (video)
        onVolumeChange?.({ nativeEvent: { volume: video.volume * 100, muted: video.muted } });
    },
    onEnded: () => {
      emitState('ended', false);
      onEnd?.({ nativeEvent: { reason: 'ended' } });
    },
    onError: () => {
      const message = videoRef.current?.error?.message || 'The browser could not play this media.';
      onError?.({ nativeEvent: { error: message } });
    },
  });
});

export default {};
