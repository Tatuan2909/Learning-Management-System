import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { getBackendRootUrl } from '../../api/config';
import { ParsedDocumentInfo } from '../../utils/mediaHelper';
import { getPdfViewerHtml } from './mediaHtml';
import { sharedStyles } from './sharedStyles';

export interface DocumentViewerCardProps {
  docInfo: ParsedDocumentInfo;
}

/** In-app direct document reader (PDF / DOCX) rendered through WebView. */
export const DocumentViewerCard: React.FC<DocumentViewerCardProps> = ({
  docInfo
}) => {
  return (
    <View style={styles.docDirectCard}>
      <View style={styles.docDirectHeader}>
        <View
          style={[
            styles.docDirectIconBox,
            docInfo.fileExt === 'PDF' ? styles.docIconBoxPdf : styles.docIconBoxWord
          ]}
        >
          <Feather
            name="file-text"
            size={20}
            color={docInfo.fileExt === 'PDF' ? '#E11D48' : '#2563EB'}
          />
        </View>

        <View style={styles.docDirectMeta}>
          <View style={styles.docBadgeRow}>
            <View
              style={[
                styles.docTypeBadge,
                docInfo.fileExt === 'PDF' ? styles.docBadgePdf : styles.docBadgeWord
              ]}
            >
              <Text
                style={[
                  styles.docTypeBadgeText,
                  docInfo.fileExt === 'PDF' ? styles.docBadgePdfText : styles.docBadgeWordText
                ]}
              >
                {docInfo.fileExt === 'PDF' ? 'ĐỀ CƯƠNG / TÀI LIỆU PDF' : 'TÀI LIỆU WORD'}
              </Text>
            </View>
            <View style={styles.docLiveBadge}>
              <Feather name="check" size={11} color="#16A34A" />
              <Text style={styles.docLiveBadgeText}>Xem trực tiếp</Text>
            </View>
          </View>

          <Text style={styles.docDirectFileName} numberOfLines={1}>
            {docInfo.fileName}
          </Text>
        </View>
      </View>

      {/* The In-box Document Viewer (Hiển thị trực tiếp các trang PDF/Đề cương) */}
      <View style={styles.documentViewerBox}>
        <WebView
          source={
            Platform.OS === 'ios'
              ? { uri: docInfo.originalUrl }
              : {
                  html: getPdfViewerHtml(docInfo.originalUrl, docInfo.fileName),
                  baseUrl: getBackendRootUrl()
                }
          }
          style={styles.docWebView}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          scalesPageToFit
          mixedContentMode="always"
          renderLoading={() => (
            <View style={sharedStyles.webViewLoader}>
              <ActivityIndicator size="small" color="#0D9488" />
              <Text style={sharedStyles.webViewLoaderText}>Đang nạp đề cương trực tiếp...</Text>
            </View>
          )}
          startInLoadingState
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mediaBadgeDoc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  mediaBadgeDocText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D9488'
  },
  openExternalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  openExternalText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB'
  },
  docActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  docLiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6
  },
  docLiveBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A'
  },
  documentViewerBox: {
    width: '100%',
    height: 520,
    backgroundColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#475569',
    marginTop: 6
  },
  docWebView: {
    flex: 1,
    backgroundColor: '#334155'
  },
  // Direct Document Card Styles
  docDirectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2
  },
  docDirectHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12
  },
  docDirectIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  docIconBoxPdf: {
    backgroundColor: '#FFE4E6'
  },
  docIconBoxWord: {
    backgroundColor: '#EFF6FF'
  },
  docDirectMeta: {
    flex: 1,
    gap: 4
  },
  docBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2
  },
  docTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  docBadgePdf: {
    backgroundColor: '#FFF1F2'
  },
  docBadgeWord: {
    backgroundColor: '#EFF6FF'
  },
  docTypeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  docBadgePdfText: {
    color: '#E11D48'
  },
  docBadgeWordText: {
    color: '#2563EB'
  },
  docDirectServerTag: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500'
  },
  docDirectFileName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 20
  },
  docDirectSubHint: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16
  },
  docDirectActionRow: {
    flexDirection: 'row',
    gap: 10
  },
  docOpenDirectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3
  },
  docOpenDirectBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  docDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10
  },
  docDownloadBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB'
  },
  docEmbeddedBox: {
    width: '100%',
    height: 380,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 6
  }
});
