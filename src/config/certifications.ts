import type { Certification } from '../types';

export const certifications: Certification[] = [
  {
    id: 'md-102',
    name: 'Microsoft 365 Endpoint Administrator',
    code: 'MD-102',
    color: '#0078D4',
    accentColor: '#50E6FF',
    domains: [
      'Deploy and maintain Windows client',
      'Manage identity and compliance',
      'Manage, maintain, and protect devices',
      'Manage applications',
    ],
    examDuration: 120,
    passingScore: 700,
    questionCount: 45,
    available: true,
  },
  {
    id: 'az-900',
    name: 'Azure Fundamentals',
    code: 'AZ-900',
    color: '#0062AD',
    accentColor: '#50E6FF',
    domains: [
      'Describe cloud concepts',
      'Describe Azure architecture and services',
      'Describe Azure management and governance',
    ],
    examDuration: 65,
    passingScore: 700,
    questionCount: 40,
    available: false,
  },
  {
    id: 'az-104',
    name: 'Azure Administrator',
    code: 'AZ-104',
    color: '#005BA1',
    accentColor: '#50E6FF',
    domains: [
      'Manage Azure identities and governance',
      'Implement and manage storage',
      'Deploy and manage Azure compute resources',
      'Implement and manage virtual networking',
      'Monitor and maintain Azure resources',
    ],
    examDuration: 120,
    passingScore: 700,
    questionCount: 50,
    available: false,
  },
  {
    id: 'sc-900',
    name: 'Security, Compliance, and Identity Fundamentals',
    code: 'SC-900',
    color: '#0F6CBD',
    accentColor: '#50E6FF',
    domains: [
      'Describe security, compliance, and identity concepts',
      'Describe capabilities of Microsoft Entra',
      'Describe Microsoft security solutions',
      'Describe Microsoft compliance solutions',
    ],
    examDuration: 65,
    passingScore: 700,
    questionCount: 45,
    available: false,
  },
];

export const getCertById = (id: string): Certification | undefined =>
  certifications.find((c) => c.id === id);
