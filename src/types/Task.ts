export type Prioridade = 'Baixa' | 'Média' | 'Alta';

export interface Tarefa {
  id: string;
  titulo: string;
  descricao: string;
  prioridade: Prioridade;
  prazo: string;
  concluida: boolean;
  dataCriacao: string;
  imagemUri?: string;
  lembreteAtivo?: boolean;
  lembreteDataHora?: string;
  notificationId?: string;
}

export type RootStackParamList = {
  Home: undefined;
  TaskForm: { tarefa?: Tarefa } | undefined;
  TaskDetails: { tarefaId: string };
};