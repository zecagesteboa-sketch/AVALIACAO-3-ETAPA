import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Prioridade } from '../types/Task';

interface PriorityBadgeProps {
  prioridade: Prioridade;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ prioridade }) => {
  const getCores = () => {
    switch (prioridade) {
      case 'Alta':
        return { fundo: '#FEE2E2', texto: '#B91C1C', borda: '#FCA5A5' };
      case 'Média':
        return { fundo: '#FEF3C7', texto: '#B45309', borda: '#FCD34D' };
      case 'Baixa':
      default:
        return { fundo: '#DCFCE7', texto: '#15803D', borda: '#86EFAC' };
    }
  };

  const cores = getCores();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cores.fundo, borderColor: cores.borda },
      ]}
    >
      <Text style={[styles.texto, { color: cores.texto }]}>{prioridade}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  texto: {
    fontSize: 12,
    fontWeight: '700',
  },
});