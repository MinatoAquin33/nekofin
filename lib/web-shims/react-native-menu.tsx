import React from 'react';
import { View } from 'react-native';

export type MenuAction = { id: string; title: string; state?: string; attributes?: unknown };

export function MenuView({ children, actions = [], onPressAction, onOpenMenu, onCloseMenu }: any) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {children}
      {React.createElement(
        'select',
        {
          value: '',
          'aria-label': 'menu',
          onFocus: onOpenMenu,
          onBlur: onCloseMenu,
          onChange: (event: React.ChangeEvent<HTMLSelectElement>) => {
            const value = event.target.value;
            if (value) onPressAction?.({ nativeEvent: { event: value } });
            event.target.value = '';
          },
          style: { width: 24, opacity: 0.01, cursor: 'pointer' },
        },
        [
          React.createElement('option', { key: '', value: '' }, ''),
          ...actions.map((action: MenuAction) =>
            React.createElement('option', { key: action.id, value: action.id }, action.title),
          ),
        ],
      )}
    </View>
  );
}
