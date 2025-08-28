import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [tarefa, setTarefa] = useState('');
  const [tarefas, setTarefas] = useState([]);

  useEffect(() => {
    carregarTarefas();
  }, []);

  async function carregarTarefas() {
    try {
      const tarefasSalvas = await AsyncStorage.getItem('listaTarefas');
      if (tarefasSalvas) {
        setTarefas(JSON.parse(tarefasSalvas));
      }
    } catch (error) {
      console.log('Erro ao carregar tarefas:', error);
    }
  }

  async function salvarTarefas(novasTarefas) {
    try {
      await AsyncStorage.setItem('listaTarefas', JSON.stringify(novasTarefas));
    } catch (error) {
      console.log('Erro ao salvar tarefas:', error);
    }
  }

  function adicionarTarefa() {
    if (tarefa.trim() === '') {
      Alert.alert('Atenção', 'Digite uma tarefa antes de adicionar!');
      return;
    }
    const novaLista = [...tarefas, { id: Date.now().toString(), texto: tarefa.trim() }];
    setTarefas(novaLista);
    salvarTarefas(novaLista);
    setTarefa('');
  }

  function removerTarefa(id) {
    Alert.alert(
      'Remover tarefa',
      'Tem certeza que deseja remover esta tarefa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            const novaLista = tarefas.filter(t => t.id !== id);
            setTarefas(novaLista);
            salvarTarefas(novaLista);
          },
        },
      ]
    );
  }

  function limparTudo() {
    Alert.alert(
      'Limpar tudo',
      'Deseja apagar todas as tarefas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: async () => {
            setTarefas([]);
            await AsyncStorage.removeItem('listaTarefas');
          },
        },
      ]
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.tarefaItem}>
      <Text style={styles.tarefaTexto}>{item.texto}</Text>
      <TouchableOpacity
        onPress={() => removerTarefa(item.id)}
        style={styles.botaoRemover}
        activeOpacity={0.7}
      >
        <Text style={styles.textoBotaoRemover}>X</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Lista de Tarefas do McQueen 🏁</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Digite uma nova tarefa"
          value={tarefa}
          onChangeText={setTarefa}
          placeholderTextColor="#aaa"
        />
        <Button title="Adicionar" color="#d32f2f" onPress={adicionarTarefa} />
      </View>

      {tarefas.length === 0 ? (
        <Text style={styles.mensagemVazia}>
          Nenhuma tarefa por aqui! Vamos acelerar e adicionar uma? 🏎️
        </Text>
      ) : (
        <FlatList
          data={tarefas}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          style={styles.lista}
          keyboardShouldPersistTaps="handled"
        />
      )}

      {tarefas.length > 0 && (
        <View style={styles.botaoLimparContainer}>
          <Button title="Limpar Tudo" color="#b71c1c" onPress={limparTudo} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffebee',
    padding: 20,
    paddingTop: 50,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'sans-serif-condensed',
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  input: {
    flex: 1,
    borderColor: '#d32f2f',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 10,
    color: '#000',
    fontSize: 16,
    height: 45,
  },
  lista: {
    flex: 1,
    marginTop: 10,
  },
  tarefaItem: {
    backgroundColor: '#ffcdd2',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tarefaTexto: {
    fontSize: 18,
    color: '#b71c1c',
  },
  botaoRemover: {
    backgroundColor: '#b71c1c',
    borderRadius: 20,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoRemover: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    lineHeight: 18,
  },
  botaoLimparContainer: {
    marginTop: 10,
  },
  mensagemVazia: {
    fontSize: 18,
    color: '#d32f2f',
    textAlign: 'center',
    marginTop: 50,
    fontStyle: 'italic',
  },
});
