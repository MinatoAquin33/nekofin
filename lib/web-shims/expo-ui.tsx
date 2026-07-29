import React from 'react';
import {
  Pressable,
  Switch as ReactNativeSwitch,
  Text as ReactNativeText,
  StyleSheet,
  View,
} from 'react-native';

const Section = ({ title, children }: any) => (
  <View style={styles.section}>
    {title ? <ReactNativeText style={styles.sectionTitle}>{title}</ReactNativeText> : null}
    {children}
  </View>
);

export const FieldGroup = Object.assign(
  ({ children, testID }: any) => (
    <View testID={testID} style={styles.group}>
      {children}
    </View>
  ),
  { Section },
);

export function ListItem({ children, leading, trailing, supportingText, onPress }: any) {
  const content = (
    <View style={styles.item}>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.content}>
        {typeof children === 'string' ? (
          <ReactNativeText style={styles.title}>{children}</ReactNativeText>
        ) : (
          children
        )}
        {supportingText ? (
          typeof supportingText === 'string' ? (
            <ReactNativeText style={styles.subtitle}>{supportingText}</ReactNativeText>
          ) : (
            supportingText
          )
        ) : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}

export function Text({ children, textStyle, numberOfLines }: any) {
  return (
    <ReactNativeText style={textStyle} numberOfLines={numberOfLines}>
      {children}
    </ReactNativeText>
  );
}

export function Button({ label, onPress, disabled }: any) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <ReactNativeText style={styles.buttonText}>{label}</ReactNativeText>
    </Pressable>
  );
}

export const Switch = ReactNativeSwitch;

export function Picker({ selectedValue, onValueChange, enabled = true, children }: any) {
  const options = React.Children.toArray(children) as React.ReactElement<any>[];
  return React.createElement(
    'select',
    {
      value: selectedValue,
      disabled: !enabled,
      onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
        onValueChange?.(event.target.value),
      style: { color: 'inherit', background: 'transparent', maxWidth: 220 },
    },
    options.map((option) =>
      React.createElement(
        'option',
        { key: option.props.value, value: option.props.value },
        option.props.label,
      ),
    ),
  );
}
function PickerItem() {
  return null;
}
Picker.Item = PickerItem;

export function Slider({ value, min = 0, max = 1, step = 0.01, disabled, onValueChange }: any) {
  return React.createElement('input', {
    type: 'range',
    value,
    min,
    max,
    step,
    disabled,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      onValueChange?.(Number(event.target.value)),
    style: { width: '100%' },
  });
}

export function BottomSheet({ isPresented, onDismiss, children, testID }: any) {
  if (!isPresented) return null;
  return (
    <View testID={testID} style={styles.sheetBackdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      <View style={styles.sheet}>{children}</View>
    </View>
  );
}

export function RNHostView({ children, style }: any) {
  return <View style={style}>{children}</View>;
}

export const Host = RNHostView;
export const Image = () => null;
export const BasicAlertDialog = View;
export const TextField = View;
export const OutlinedTextField = View;
export const BasicTextField = View;
export const HorizontalPager = View;
export const useNativeState = (initialValue: unknown) => React.useState(initialValue);

const styles = StyleSheet.create({
  group: { gap: 8 },
  section: { gap: 4, marginBottom: 16 },
  sectionTitle: { color: '#9ca3af', fontSize: 13, marginBottom: 4 },
  item: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  leading: { width: 32, alignItems: 'center' },
  content: { flex: 1, gap: 3 },
  trailing: { alignItems: 'flex-end' },
  title: { color: '#fff', fontSize: 16 },
  subtitle: { color: '#9ca3af', fontSize: 13 },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#2563eb',
  },
  buttonText: { color: '#fff', fontWeight: '600', textAlign: 'center' },
  disabled: { opacity: 0.5 },
  sheetBackdrop: {
    position: 'absolute',
    inset: 0,
    zIndex: 1000,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    maxHeight: '90%',
    backgroundColor: '#18181b',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
});
