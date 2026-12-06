import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Animated, Dimensions, Easing, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { color } from '@/components/PrototypeUI';

const useNativeDriver = Platform.OS !== 'web';
const easeOut = Easing.out(Easing.cubic);
const webHandle = Platform.select({ web: { touchAction: 'none' as const, userSelect: 'none' as const } });

export function TradeSheet({ visible, dismissible, onDismiss, children }: {
  visible: boolean; dismissible: boolean; onDismiss: () => void; children: (dismiss: () => void) => ReactNode;
}) {
  const [offset] = useState(() => new Animated.Value(32));
  const [dim] = useState(() => new Animated.Value(0));
  const [closing, setClosing] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(0);

  useLayoutEffect(() => {
    if (!visible) return;

    offset.setValue(32);
    dim.setValue(0);
    const entrance = Animated.parallel([
      Animated.timing(offset, { toValue: 0, duration: 200, easing: easeOut, useNativeDriver }),
      Animated.timing(dim, { toValue: 0.4, duration: 160, easing: easeOut, useNativeDriver }),
    ], { stopTogether: false });
    entrance.start();

    return () => {
      offset.stopAnimation();
      dim.stopAnimation();
    };
  }, [visible, offset, dim]);

  const dismiss = useCallback(() => {
    if (!dismissible || closing) return;
    setClosing(true);
    const distance = (sheetHeight || Dimensions.get('screen').height) + 24;

    Animated.parallel([
      Animated.timing(dim, { toValue: 0, duration: 150, easing: easeOut, useNativeDriver }),
      Animated.timing(offset, { toValue: distance, duration: 210, easing: easeOut, useNativeDriver }),
    ]).start(({ finished }) => {
      if (finished) onDismiss();
      setClosing(false);
    });
  }, [closing, dismissible, dim, offset, onDismiss, sheetHeight]);

  const pan = useMemo(() => {
    function snapBack() {
      if (closing) return;
      Animated.spring(offset, { toValue: 0, useNativeDriver, speed: 24, bounciness: 0, isInteraction: false }).start();
    }

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dx, dy }) => dismissible && !closing && dy > 5 && dy > Math.abs(dx),
      onPanResponderGrant: () => offset.stopAnimation(),
      onPanResponderMove: (_, { dy }) => offset.setValue(Math.max(0, dy)),
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy >= 80 || (dy >= 24 && vy >= 0.65)) dismiss();
        else snapBack();
      },
      onPanResponderTerminate: snapBack,
    });
  }, [closing, dismissible, offset, dismiss]);

  return <Modal visible={visible} transparent animationType="none" onRequestClose={dismiss}>
    <View style={styles.overlay}>
      <Animated.View pointerEvents="none" testID="trade-sheet-backdrop"
        style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: dim }]} />
      {dismissible && <Pressable accessibilityRole="button" accessibilityLabel="Close trade dialog" onPress={dismiss}
        disabled={closing} style={StyleSheet.absoluteFill} />}
      <KeyboardAvoidingView pointerEvents="box-none" style={styles.anchor} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View pointerEvents={closing ? 'none' : 'auto'} testID="trade-sheet"
          onLayout={event => setSheetHeight(event.nativeEvent.layout.height)}
          style={[styles.sheet, { transform: [{ translateY: offset }] }]}>
          <SafeAreaView style={styles.contentArea} edges={['bottom', 'left', 'right']}>
            {dismissible && <View {...pan.panHandlers} testID="trade-sheet-handle" style={[styles.handleArea, webHandle]}>
              <View style={styles.handle} />
            </View>}
            <ScrollView keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.content, !dismissible && styles.requiredContent]}>
              {children(dismiss)}
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  backdrop: { backgroundColor: '#000' },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '90%', backgroundColor: color.paper, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  contentArea: { flexShrink: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  requiredContent: { paddingTop: 20 },
  handleArea: { height: 39, paddingTop: 6, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 36, height: 5, backgroundColor: '#D1D1D1', borderRadius: 5 },
});
