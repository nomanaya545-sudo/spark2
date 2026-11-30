import { PrototypeAssessmentAgent } from './assessmentAgent';
import { PrototypeExplanationAgent } from './explanationAgent';
import type {
  AgentCapabilityDescriptor,
  AgentId,
  IAssessmentAgent,
  IExplanationAgent,
  IOrchestrator,
  IVoiceAgent,
} from './types';
import { PrototypeVoiceAgent } from './voiceAgent';

class SparkAgentOrchestrator implements IOrchestrator {
  private explanationAgent: IExplanationAgent = new PrototypeExplanationAgent();
  private voiceAgent: IVoiceAgent = new PrototypeVoiceAgent();
  private assessmentAgent: IAssessmentAgent = new PrototypeAssessmentAgent();
  private extraAgents: Map<AgentId, AgentCapabilityDescriptor> = new Map();

  listRegisteredAgents(): AgentCapabilityDescriptor[] {
    return [
      this.explanationAgent.descriptor,
      this.voiceAgent.descriptor,
      this.assessmentAgent.descriptor,
      ...Array.from(this.extraAgents.values()),
    ];
  }

  registerAgent(descriptor: AgentCapabilityDescriptor): void {
    this.extraAgents.set(descriptor.id, descriptor);
  }

  getExplanationAgent(): IExplanationAgent {
    return this.explanationAgent;
  }

  getVoiceAgent(): IVoiceAgent {
    return this.voiceAgent;
  }

  getAssessmentAgent(): IAssessmentAgent {
    return this.assessmentAgent;
  }
}

export const sparkOrchestrator = new SparkAgentOrchestrator();
