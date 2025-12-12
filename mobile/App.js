// Mobile app for offline savings group management
// This is a React Native structure for the mobile application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  FlatList,
  TextInput,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';

// Mock data storage for offline functionality
const mockGroups = [
  { id: '1', name: 'Finoana Savings', members: 25, totalSavings: 1250000 },
  { id: '2', name: 'Famantarana Group', members: 18, totalSavings: 980000 },
  { id: '3', name: 'Asa Mihaja', members: 22, totalSavings: 1100000 },
];

const mockTransactions = [
  { id: '1', groupId: '1', memberId: '101', type: 'deposit', amount: 50000, date: '2023-07-15' },
  { id: '2', groupId: '1', memberId: '102', type: 'withdrawal', amount: 30000, date: '2023-07-14' },
  { id: '3', groupId: '2', memberId: '201', type: 'loan_repayment', amount: 125000, date: '2023-07-13' },
];

const App = () => {
  const [groups, setGroups] = useState(mockGroups);
  const [transactions, setTransactions] = useState(mockTransactions);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newTransaction, setNewTransaction] = useState({
    groupId: '',
    memberId: '',
    type: 'deposit',
    amount: '',
  });

  // Simulate offline data synchronization
  useEffect(() => {
    // In a real app, this would sync with the backend when online
    console.log('Checking for offline transactions to sync...');
  }, []);

  const handleAddTransaction = () => {
    if (!newTransaction.groupId || !newTransaction.memberId || !newTransaction.amount) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const transaction = {
      id: Date.now().toString(),
      ...newTransaction,
      amount: parseInt(newTransaction.amount),
      date: new Date().toISOString().split('T')[0],
    };

    setTransactions([transaction, ...transactions]);
    setNewTransaction({ groupId: '', memberId: '', type: 'deposit', amount: '' });
    
    // Update group total savings based on transaction type
    if (newTransaction.type === 'deposit') {
      setGroups(groups.map(group => 
        group.id === newTransaction.groupId 
          ? { ...group, totalSavings: group.totalSavings + parseInt(newTransaction.amount) } 
          : group
      ));
    } else if (newTransaction.type === 'withdrawal') {
      setGroups(groups.map(group => 
        group.id === newTransaction.groupId 
          ? { ...group, totalSavings: Math.max(0, group.totalSavings - parseInt(newTransaction.amount)) } 
          : group
      ));
    }

    Alert.alert('Success', 'Transaction added successfully');
  };

  const renderDashboard = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Savings Group Dashboard</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{groups.length}</Text>
          <Text style={styles.statLabel}>Groups</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {groups.reduce((sum, group) => sum + group.members, 0)}
          </Text>
          <Text style={styles.statLabel}>Members</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {groups.reduce((sum, group) => sum + group.totalSavings, 0).toLocaleString()} MGA
          </Text>
          <Text style={styles.statLabel}>Total Savings</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      <FlatList
        data={transactions.slice(0, 5)}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.transactionItem}>
            <Text style={styles.transactionType}>{item.type}</Text>
            <Text style={styles.transactionAmount}>{item.amount.toLocaleString()} MGA</Text>
            <Text style={styles.transactionDate}>{item.date}</Text>
          </View>
        )}
      />
    </View>
  );

  const renderGroups = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Groups</Text>
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.groupCard}>
            <Text style={styles.groupName}>{item.name}</Text>
            <Text style={styles.groupMembers}>{item.members} members</Text>
            <Text style={styles.groupSavings}>{item.totalSavings.toLocaleString()} MGA</Text>
          </View>
        )}
      />
    </View>
  );

  const renderTransactions = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Add Transaction</Text>
      
      <View style={styles.formContainer}>
        <Text style={styles.label}>Group</Text>
        <TextInput
          style={styles.input}
          placeholder="Group ID"
          value={newTransaction.groupId}
          onChangeText={(text) => setNewTransaction({...newTransaction, groupId: text})}
        />
        
        <Text style={styles.label}>Member ID</Text>
        <TextInput
          style={styles.input}
          placeholder="Member ID"
          value={newTransaction.memberId}
          onChangeText={(text) => setNewTransaction({...newTransaction, memberId: text})}
        />
        
        <Text style={styles.label}>Type</Text>
        <View style={styles.picker}>
          {['deposit', 'withdrawal', 'loan_repayment', 'loan_disbursement'].map(type => (
            <Button
              key={type}
              title={type}
              color={newTransaction.type === type ? '#3498db' : '#bdc3c7'}
              onPress={() => setNewTransaction({...newTransaction, type})}
            />
          ))}
        </View>
        
        <Text style={styles.label}>Amount (MGA)</Text>
        <TextInput
          style={styles.input}
          placeholder="Amount"
          keyboardType="numeric"
          value={newTransaction.amount}
          onChangeText={(text) => setNewTransaction({...newTransaction, amount: text})}
        />
        
        <Button title="Add Transaction" onPress={handleAddTransaction} />
      </View>
      
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.transactionItem}>
            <Text style={styles.transactionType}>{item.type}</Text>
            <Text style={styles.transactionAmount}>{item.amount.toLocaleString()} MGA</Text>
            <Text style={styles.transactionDate}>{item.date}</Text>
          </View>
        )}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'groups' && renderGroups()}
      {activeTab === 'transactions' && renderTransactions()}
      
      <View style={styles.tabBar}>
        <Button title="Dashboard" onPress={() => setActiveTab('dashboard')} />
        <Button title="Groups" onPress={() => setActiveTab('groups')} />
        <Button title="Transactions" onPress={() => setActiveTab('transactions')} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2c3e50',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 12,
    color: '#2c3e50',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    width: '30%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3498db',
  },
  statLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 4,
  },
  groupCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  groupMembers: {
    fontSize: 14,
    color: '#7f8c8d',
    marginVertical: 4,
  },
  groupSavings: {
    fontSize: 14,
    fontWeight: '600',
    color: '#27ae60',
  },
  formContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginVertical: 8,
    color: '#2c3e50',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 4,
    fontSize: 16,
    marginBottom: 12,
  },
  picker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  transactionItem: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  transactionType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#27ae60',
  },
  transactionDate: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
});

export default App;