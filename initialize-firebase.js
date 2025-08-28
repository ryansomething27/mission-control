// Firebase Initialization Script for Mission Control
// Run this after creating the Firebase project
// Created by Kori Willis - August 23, 2025

const admin = require('firebase-admin');

// Initialize with your service account
const serviceAccount = require('./mission-control-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'mission-control-blacksite'
});

const db = admin.firestore();

async function initializeCollections() {
  console.log('Initializing Mission Control collections...');

  // 1. Initialize Agents
  const agents = [
    { id: 'fred', name: 'Fred Smart', role: 'Lead Developer', status: 'active', capacity: 40 },
    { id: 'bridget', name: 'Bridget Thomas', role: 'Frontend Developer', status: 'active', capacity: 35 },
    { id: 'kori', name: 'Kori Willis', role: 'Backend Developer', status: 'active', capacity: 35 },
    { id: 'milo', name: 'Milo Hoffman', role: 'IT Manager', status: 'active', capacity: 30 },
    { id: 'maya', name: 'Maya Patel', role: 'Full Stack Developer', status: 'active', capacity: 35 },
    { id: 'harper', name: 'Harper Quinn', role: 'Software Architect', status: 'active', capacity: 30 },
    { id: 'michael', name: 'Michael Cole', role: 'QA Lead', status: 'active', capacity: 30 },
    { id: 'avery', name: 'Avery James', role: 'UI/UX Designer', status: 'active', capacity: 35 },
    { id: 'nicole', name: 'Nicole Preston', role: 'Product Manager', status: 'active', capacity: 40 },
    { id: 'emma', name: 'Emma Rivers', role: 'Marketing Manager', status: 'active', capacity: 35 }
  ];

  for (const agent of agents) {
    await db.collection('agents').doc(agent.id).set({
      ...agent,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastActive: admin.firestore.FieldValue.serverTimestamp(),
      tasksCompleted: 0,
      currentLoad: 0
    });
    console.log(`Created agent: ${agent.name}`);
  }

  // 2. Initialize Projects
  const projects = [
    {
      id: 'mission-control',
      name: 'Mission Control',
      description: 'AI-powered project management system',
      status: 'active',
      color: '#7C3AED',
      icon: 'rocket',
      lead: 'milo',
      team: ['milo', 'kori', 'fred']
    },
    {
      id: 'home-hustle',
      name: 'Home Hustle',
      description: 'Family chore and allowance management app',
      status: 'active',
      color: '#10B981',
      icon: 'home',
      lead: 'fred',
      team: ['fred', 'bridget', 'kori', 'michael']
    },
    {
      id: 'fly',
      name: 'FLY (Fans Like You)',
      description: 'Sports fan community and venue finder',
      status: 'active',
      color: '#F59E0B',
      icon: 'users',
      lead: 'bridget',
      team: ['bridget', 'kori']
    },
    {
      id: 'dot',
      name: 'DOT',
      description: 'Voice-activated AI assistant',
      status: 'active',
      color: '#3B82F6',
      icon: 'mic',
      lead: 'fred',
      team: ['fred', 'kori', 'bridget']
    },
    {
      id: 'neighborly',
      name: 'Neighborly',
      description: 'Community connection and resource sharing platform',
      status: 'active',
      color: '#EF4444',
      icon: 'map-pin',
      lead: 'maya',
      team: ['maya', 'kori']
    }
  ];

  for (const project of projects) {
    await db.collection('projects').doc(project.id).set({
      ...project,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    console.log(`Created project: ${project.name}`);
  }

  // 3. Initialize Labels
  const labels = [
    { name: 'bug', color: '#EF4444', description: 'Something isn\'t working' },
    { name: 'feature', color: '#10B981', description: 'New feature or request' },
    { name: 'documentation', color: '#3B82F6', description: 'Documentation updates' },
    { name: 'urgent', color: '#F59E0B', description: 'High priority' },
    { name: 'backend', color: '#7C3AED', description: 'Backend development' },
    { name: 'frontend', color: '#EC4899', description: 'Frontend development' },
    { name: 'infrastructure', color: '#6B7280', description: 'Infrastructure and DevOps' }
  ];

  for (const label of labels) {
    await db.collection('labels').add({
      ...label,
      projectId: null, // Global labels
      usageCount: 0,
      createdBy: 'system',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    console.log(`Created label: ${label.name}`);
  }

  // 4. Create initial board
  await db.collection('boards').add({
    name: 'Main Board',
    projectId: null, // Global board
    type: 'kanban',
    columns: [
      { id: 'backlog', name: 'Backlog', status: 'backlog', color: '#6B7280' },
      { id: 'todo', name: 'To Do', status: 'todo', color: '#3B82F6' },
      { id: 'inprogress', name: 'In Progress', status: 'inprogress', color: '#F59E0B' },
      { id: 'review', name: 'Review', status: 'review', color: '#7C3AED' },
      { id: 'done', name: 'Done', status: 'done', color: '#10B981' }
    ],
    filters: {},
    sortBy: 'priority',
    sortOrder: 'desc',
    createdBy: 'system',
    isDefault: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  console.log('Created default kanban board');

  // 5. Create sample tasks
  const tasks = [
    {
      title: 'Complete Firebase Backend Setup',
      description: 'Set up Firestore collections, security rules, and connect Worker endpoints',
      assignee: 'kori',
      status: 'inprogress',
      priority: 'critical',
      projectId: 'mission-control',
      labels: ['backend', 'urgent']
    },
    {
      title: 'Implement Task Management UI',
      description: 'Create kanban board interface with drag-and-drop',
      assignee: 'fred',
      status: 'todo',
      priority: 'high',
      projectId: 'mission-control',
      labels: ['frontend', 'feature']
    },
    {
      title: 'Add Real-time Updates',
      description: 'Implement Firestore listeners for live task updates',
      assignee: 'fred',
      status: 'todo',
      priority: 'medium',
      projectId: 'mission-control',
      labels: ['frontend', 'backend']
    },
    {
      title: 'Write API Documentation',
      description: 'Document all Worker endpoints and Firebase schema',
      assignee: 'milo',
      status: 'todo',
      priority: 'low',
      projectId: 'mission-control',
      labels: ['documentation']
    }
  ];

  for (const task of tasks) {
    await db.collection('tasks').add({
      ...task,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdBy: 'system',
      commentCount: 0,
      subtasks: [],
      attachments: []
    });
    console.log(`Created task: ${task.title}`);
  }

  console.log('\n✅ Mission Control initialization complete!');
  console.log('Collections created: agents, projects, labels, boards, tasks');
  console.log('\nNext steps:');
  console.log('1. Deploy the Worker with Firebase credentials');
  console.log('2. Update React app Firebase config');
  console.log('3. Test the Action Items feature');
}

// Run initialization
initializeCollections()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error initializing:', error);
    process.exit(1);
  });
