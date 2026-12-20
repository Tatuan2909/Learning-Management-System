import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { ParsedVideoInfo } from '../../utils/mediaHelper';
import { getVideoPlayerConfig } from './mediaHtml';
import { sharedStyles } from './sharedStyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface VideoPlayerCardProps {
  videoInfo: ParsedVideoInfo | null;
}

/** In-app direct video player (YouTube, Google Drive, MP4) or empty placeholder. */
export const VideoPlayerCard: React.FC<VideoPlayerCardProps> = ({
  videoInfo
}) => {
  return (
    videoInfo?.embedUrl ? (
      <View style={styles.mediaCard}>
        <View style={styles.mediaCardHeader}>
          <View style={styles.mediaBadgeVideo}>
            <Feather name="play-circle" size={15} color="#2563EB" />
            <Text style={styles.mediaBadgeVideoText}>
              {videoInfo.isGoogleDrive ? 'Video Google Drive' : 'Video bài giảng trực tiếp'}
            </Text>
          </View>

          <View style={styles.mediaBadgeLiveBox}>
            <View style={styles.liveIndicatorDot} />
            <Text style={styles.mediaBadgeLiveText}>Trực tiếp trên ứng dụng</Text>
          </View>
        </View>

        {/* Embedded 16:9 Video Player */}
        <View style={styles.videoPlayerBox}>
          <WebView
            key={videoInfo.embedUrl}
            source={getVideoPlayerConfig(videoInfo).source}
            style={styles.videoWebView}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={true}
            javaScriptEnabled
            domStorageEnabled
            scrollEnabled={false}
            originWhitelist={['*']}
            mixedContentMode="always"
            userAgent={
              Platform.OS === 'android'
                ? 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
                : 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
            }
            renderLoading={() => (
              <View style={sharedStyles.webViewLoader}>
                <ActivityIndicator size="small" color="#2563EB" />
                <Text style={sharedStyles.webViewLoaderText}>Đang nạp video bài giảng...</Text>
              </View>
            )}
            startInLoadingState
          />
        </View>
      </View>
    ) : (
      <View style={styles.mediaCard}>
        <View style={styles.mediaCardHeader}>
          <View style={styles.mediaBadgeVideo}>
            <Feather name="play-circle" size={15} color="#64748B" />
            <Text style={styles.mediaBadgeVideoEmptyText}>Bài giảng Video</Text>
          </View>
          <View style={styles.mediaBadgeEmptyTag}>
            <Text style={styles.mediaBadgeEmptyTagText}>Chưa có link</Text>
          </View>
        </View>
        <View style={styles.videoEmptyBox}>
          <Feather name="video-off" size={32} color="#94A3B8" />
          <Text style={styles.videoEmptyTitle}>Chưa có liên kết video hoặc URL không khả dụng</Text>
          <Text style={styles.videoEmptySub}>
            Giảng viên có thể cập nhật đường link video trong Bảng điều khiển giảng viên.
          </Text>
        </View>
      </View>
    )
  );
};

const styles = StyleSheet.create({
  // Media (Video / Document) Styles
  mediaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden'
  },
  mediaCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  mediaBadgeVideo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  mediaBadgeVideoText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB'
  },
  mediaBadgeLiveBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  liveIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A'
  },
  mediaBadgeLiveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A'
  },
  mediaBadgeVideoEmptyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B'
  },
  mediaBadgeEmptyTag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  mediaBadgeEmptyTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B'
  },
  videoEmptyBox: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC'
  },
  videoEmptyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center'
  },
  videoEmptySub: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 16
  },
  videoPlayerBox: {
    width: '100%',
    height: Math.round((SCREEN_WIDTH - 32) * (9 / 16)), // 16:9 aspect ratio
    backgroundColor: '#0F172A',
    overflow: 'hidden'
  },
  videoWebView: {
    flex: 1,
    backgroundColor: '#000000'
  }
});
