import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EmptyStateProps {
  titulo: string;
  subtitulo: string;
  textoBotao?: string;
  onPressBotao?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  titulo,
  subtitulo,
  textoBotao,
  onPressBotao,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.icone}>📋</Text>
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.subtitulo}>{subtitulo}</Text>

      {textoBotao && onPressBotao && (
        <TouchableOpacity style={styles.botao} onPress={onPressBotao}>
          <Text style={styles.textoBotao}>{textoBotao}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 12,
  },
  icone: {
    fontSize: 42,
    marginBottom: 12,
  },
  titulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  botao: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});