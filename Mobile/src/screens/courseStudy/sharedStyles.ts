import { StyleSheet } from 'react-native';

/** Styles used by more than one CourseStudy component. */
export const sharedStyles = StyleSheet.create({
  // Sub Loading
  subLoadingContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  subLoadingText: {
    marginTop: 8,
    fontSize: 13,
    color: '#64748B'
  },
  buttonDisabled: {
    opacity: 0.6
  },
  webViewLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8
  },
  webViewLoaderText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500'
  }
});
