export type RuleCategory = 
  | 'Data Quality'
  | 'Matching'
  | 'Coding & Allocation'
  | 'Exception'
  | 'Auto-Approval'
  | 'Approval Routing';

export const RULE_CATEGORIES: RuleCategory[] = [
  'Data Quality',
  'Matching',
  'Coding & Allocation',
  'Exception',
  'Auto-Approval',
  'Approval Routing'
];

export interface CustomField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'currency' | 'textarea';
  required: boolean;
  hidden: boolean;
  aiExtractable: boolean;
  isSystem: boolean;
  helpText?: string;
  dropdownOptions?: string[];
  textValidation?: 'none' | 'numeric' | 'alphanumeric';
  maxLength?: number;
  dateConstraint?: 'any' | 'past' | 'future';
  dateFormat?: string;
  availableRuleTypes: RuleCategory[];
}
