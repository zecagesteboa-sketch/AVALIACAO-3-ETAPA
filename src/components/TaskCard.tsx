import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tarefa } from '../types/Task';
import { PriorityBadge } from './PriorityBadge';

interface TaskCardProps {
  tarefa: Tarefa;
  onPressDetalhes: (tarefa: Tarefa) => void;
  onToggleConcluida: (tarefa: Tarefa) => void;
  onExcluir: (tarefa: Tarefa) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  tarefa,
  onPressDetalhes,
  onToggleConcluida,
  onExcluir,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, tarefa.concluida && styles.cardConcluido]}
      onPress={() => onPressDetalhes(tarefa)}
      activeOpacity={0.85}
    >
      <View style={styles.topo}>
        <PriorityBadge prioridade={tarefa.prioridade} />
        <Text style={styles.statusTexto}>
          {tarefa.concluida ? '✅ Concluída' : '⏳ Pendente'}
        </Text>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.textos}>
          <Text
            style={[styles.titulo, tarefa.concluida && styles.tituloConcluido]}
            numberOfLines={1}
          >
            {tarefa.titulo}
          </Text>
          <Text style={styles.descricao} numberOfLines={2}>
            {tarefa.descricao}
          </Text>
          {tarefa.prazo ? (
            <Text style={styles.prazo}>📅 Prazo: {tarefa.prazo}</Text>
          ) : null}
          {tarefa.lembreteAtivo && tarefa.lembreteDataHora ? (
            <Text style={styles.lembrete}>
              🔔 Lembrete: {tarefa.lembreteDataHora}
            </Text>
          ) : null}
        </View>

        {tarefa.imagemUri ? (
          <Image source={{ uri: tarefa.imagemUri }} style={styles.miniatura} />
        ) : null}
      </View>

      <View style={styles.rodape}>
        <TouchableOpacity
          style={[
            styles.botaoAcao,
            tarefa.concluida ? styles.botaoReabrir : styles.botaoConcluir,
          ]}
          onPress={() => onToggleConcluida(tarefa)}
        >
          <Text
            style={[
              styles.textoBotaoAcao,
              tarefa.concluida ? styles.textoReabrir : styles.textoConcluir,
            ]}
          >
            {tarefa.concluida ? 'Reabrir' : 'Concluir'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botaoAcao, styles.botaoDetalhes]}
          onPress={() => onPressDetalhes(tarefa)}
        >
          <Text style={styles.textoDetalhes}>Consultar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botaoAcao, styles.botaoExcluir]}
          onPress={() => onExcluir(tarefa)}
        >
          <Text style={styles.textoExcluir}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardConcluido: {
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
  },
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  conteudo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  textos: {
    flex: 1,
  },
  titulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  tituloConcluido: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  descricao: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 6,
  },
  prazo: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
  lembrete: {
    fontSize: 12,
    color: '#7C3AED',
    fontWeight: '700',
    marginTop: 2,
  },
  miniatura: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  botaoAcao: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  botaoConcluir: {
    backgroundColor: '#DCFCE7',
  },
  textoConcluir: {
    color: '#15803D',
  },
  botaoReabrir: {
    backgroundColor: '#FEF3C7',
  },
  textoReabrir: {
    color: '#B45309',
  },
  botaoDetalhes: {
    backgroundColor: '#EFF6FF',
  },
  textoDetalhes: {
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '700',
  },
  botaoExcluir: {
    backgroundColor: '#FEE2E2',
  },
  textoExcluir: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
  },
  textoBotaoAcao: {
    fontSize: 12,
    fontWeight: '700',
  },
});