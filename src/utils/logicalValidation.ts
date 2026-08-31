import type { FreeNode, FreeEdge } from '@/types/freeWorkspace';

export type ValidationSeverity = 'INFO' | 'WARNING' | 'HIGH_RISK' | 'BLOCKED';
export type ValidationDecision = 'ALLOW' | 'ALLOW_WITH_WARNING' | 'BLOCK';
export type ValidationCategory =
  | 'COMPATIBILITY'
  | 'PROTOCOL'
  | 'DIRECTION'
  | 'SECURITY'
  | 'DEPLOYMENT'
  | 'CLOUD'
  | 'RELIABILITY'
  | 'PERFORMANCE'
  | 'COMPLEXITY'
  | 'TOPOLOGY';

export type ArchitectureStatus =
  | 'ARCHITECTURALLY_SOUND'
  | 'WARNINGS'
  | 'HIGH_RISK'
  | 'BLOCKED'
  | 'INSUFFICIENT_INFORMATION';

export type ValidationMode = 'OFF' | 'ON_CONNECT' | 'ON_DEMAND' | 'FULL_ANALYSIS';

export interface QuickFixAction {
  action_type: 'INSERT_INTERMEDIARY' | 'CHANGE_PROTOCOL' | 'ADD_REPLICA' | 'MOVE_TO_PRIVATE_SUBNET' | 'ADD_CACHE_LAYER' | 'ADD_MESSAGE_QUEUE' | 'ADD_WAF_SHIELD';
  label: string;
  description: string;
  intermediary_component?: string;
  recommended_protocol?: string;
  parameters?: Record<string, unknown>;
}

export interface ValidationIssue {
  rule_id: string;
  title: string;
  severity: ValidationSeverity;
  decision: ValidationDecision;
  category: ValidationCategory;
  reason: string;
  recommendation: string;
  affected_nodes: string[];
  affected_edges: string[];
  evidence: string[];
  quick_fix?: QuickFixAction;
  confidence?: string;
  is_user_override?: boolean;
}

export interface ConnectionValidationResult {
  decision: ValidationDecision;
  severity: ValidationSeverity;
  is_valid: boolean;
  issues: ValidationIssue[];
  recommended_protocols: string[];
  recommended_path?: string[];
  quick_fix?: QuickFixAction;
  source_id: string;
  target_id: string;
  protocol?: string;
}

export interface GraphValidationResult {
  status: ArchitectureStatus;
  is_valid: boolean;
  decision: ValidationDecision;
  issues: ValidationIssue[];
  spofs: string[];
  bottlenecks: Array<{ node_id: string; name: string; in_degree: number; reason: string }>;
  circular_dependencies: string[][];
  summary: {
    total_nodes: number;
    total_edges: number;
    total_issues: number;
    blocked_count: number;
    high_risk_count: number;
    warning_count: number;
    info_count: number;
    detected_patterns: string[];
  };
  detected_patterns: Array<{ id: string; name: string; confidence: string; description: string }>;
}

interface ComponentSemanticInfo {
  category: string;
  layer: string;
  is_client: boolean;
  is_database: boolean;
  is_messaging: boolean;
  is_cache: boolean;
  is_gateway: boolean;
  is_relational: boolean;
}

export function resolveComponentSemantics(node: FreeNode): ComponentSemanticInfo {
  const data = node.data || {};
  const name = String(data.name || node.id || '').toLowerCase();
  const tech = String(data.technology || '').toLowerCase();
  const category = String(data.category || '').toLowerCase();

  const is_client =
    category === 'client' ||
    ['client', 'browser', 'web-app', 'mobile', 'frontend', 'ui'].some((k) => name.includes(k) || tech.includes(k));

  const is_database =
    category === 'database' ||
    ['postgres', 'mysql', 'database', 'mongo', 'aurora', 'rds', 'sqlite', 'db'].some((k) => name.includes(k) || tech.includes(k));

  const is_relational =
    is_database && ['postgres', 'mysql', 'aurora', 'rds', 'sqlite', 'relational'].some((k) => name.includes(k) || tech.includes(k));

  const is_messaging =
    category === 'messaging' ||
    ['kafka', 'queue', 'messaging', 'rabbitmq', 'sqs', 'pubsub', 'nats'].some((k) => name.includes(k) || tech.includes(k));

  const is_cache =
    ['redis', 'cache', 'memcached', 'dragonfly'].some((k) => name.includes(k) || tech.includes(k));

  const is_gateway =
    category === 'network' ||
    ['gateway', 'load-balancer', 'proxy', 'ingress', 'alb', 'nginx'].some((k) => name.includes(k) || tech.includes(k));

  let layer = 'APPLICATION';
  if (is_client) layer = 'PRESENTATION';
  else if (is_gateway) layer = 'EDGE';
  else if (is_database || is_cache) layer = 'DATA';

  return {
    category,
    layer,
    is_client,
    is_database,
    is_messaging,
    is_cache,
    is_gateway,
    is_relational,
  };
}

/**
 * Validates a single proposed connection between source and target nodes.
 * Executes in <0.5ms on client side for instant drag & drop UX.
 */
export function validateLocalConnection(
  source: FreeNode,
  target: FreeNode,
  protocol?: string
): ConnectionValidationResult {
  const sInfo = resolveComponentSemantics(source);
  const tInfo = resolveComponentSemantics(target);

  const sName = source.data?.name || source.id;
  const tName = target.data?.name || target.id;
  const tNameLower = tName.toLowerCase();
  const isDocDb = tNameLower.includes('mongo') || tNameLower.includes('document');

  // Auto-resolve natural default protocol if not explicitly specified
  let resolvedProtocol = protocol;
  if (!resolvedProtocol || !resolvedProtocol.trim()) {
    if (tInfo.is_relational && !sInfo.is_client) {
      resolvedProtocol = 'SQL';
    } else if (isDocDb && !sInfo.is_client) {
      resolvedProtocol = 'REST';
    } else if (tInfo.is_cache) {
      resolvedProtocol = 'Cache';
    } else if (tInfo.is_messaging) {
      resolvedProtocol = 'Kafka';
    } else {
      resolvedProtocol = 'REST';
    }
  }

  const proto = resolvedProtocol.trim().toUpperCase();

  const issues: ValidationIssue[] = [];
  const recommended_protocols: string[] = [];
  let recommended_path: string[] | undefined;
  let quick_fix: QuickFixAction | undefined;

  // 1. Reverse Initiation Check (Database cannot initiate to Client)
  if (sInfo.is_database && sInfo.layer === 'DATA' && tInfo.is_client) {
    issues.push({
      rule_id: 'SEC-REVERSE-DB-CLIENT-001',
      title: 'Reverse database-to-client initiation',
      severity: 'BLOCKED',
      decision: 'BLOCK',
      category: 'DIRECTION',
      reason: `Databases (${sName}) are passive stateful stores and cannot initiate outbound requests to client browsers (${tName}).`,
      recommendation: 'Reverse the connection direction so the application service initiates queries to the database.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['source.layer = DATA', 'target.layer = PRESENTATION'],
      quick_fix: {
        action_type: 'CHANGE_PROTOCOL',
        label: 'Reverse Direction',
        description: 'Reverses connection so client or backend initiates request.',
      },
    });
  }

  // 2. Direct Client-to-Database Check (BLOCK)
  if (sInfo.is_client && tInfo.is_database) {
    recommended_path = [sName, 'API Gateway', 'Backend Application Service', tName];
    quick_fix = {
      action_type: 'INSERT_INTERMEDIARY',
      label: 'Insert Backend Service',
      description: 'Places an API Gateway and Backend application service between the client and database.',
      intermediary_component: 'backend-service',
      recommended_protocol: 'HTTPS',
    };

    issues.push({
      rule_id: 'SEC-CLIENT-DATA-001',
      title: 'Direct client-to-database connection',
      severity: 'BLOCKED',
      decision: 'BLOCK',
      category: 'SECURITY',
      reason: `Client applications (${sName}) must not directly access the database layer (${tName}). This exposes credentials and circumvents access control.`,
      recommendation: 'Insert an API Gateway and backend application service between the client and the database.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['source.layer = PRESENTATION', 'target.layer = DATA', 'direct_access = forbidden'],
      quick_fix,
    });
  }

  // 3. Internet Exposure to Raw Database (BLOCK)
  if ((sName.toLowerCase().includes('internet') || sName.toLowerCase().includes('public')) && tInfo.is_database) {
    issues.push({
      rule_id: 'SEC-INTERNET-DB-001',
      title: 'Direct Internet exposure of database',
      severity: 'BLOCKED',
      decision: 'BLOCK',
      category: 'SECURITY',
      reason: `Databases (${tName}) must reside inside private subnets and never be directly exposed to public internet ingress.`,
      recommendation: 'Isolate the database inside a private subnet and route traffic through authenticated backend services.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['source = public_internet', 'target.layer = DATA'],
    });
  }

  // 4. Protocol Compatibility Validation & Explicit Rules
  if (tInfo.is_relational) {
    recommended_protocols.push('SQL');
  }
  if (isDocDb) {
    recommended_protocols.push('REST', 'TCP', 'Custom');
  }
  if (tInfo.is_messaging) {
    recommended_protocols.push('Kafka', 'Event');
  }
  if (tInfo.is_cache) {
    recommended_protocols.push('Cache', 'TCP');
  }
  if (tInfo.category === 'compute' || tInfo.category === 'network') {
    recommended_protocols.push('HTTPS', 'REST', 'gRPC', 'WebSocket');
  }

  // Explicit Compatibility Rule 1: Application Service -> Relational Database (SQL)
  if (!sInfo.is_client && tInfo.is_relational && proto === 'SQL') {
    issues.push({
      rule_id: 'compatible-application-to-relational-db',
      title: 'Compatible Application to Relational Database',
      severity: 'INFO',
      decision: 'ALLOW',
      category: 'COMPATIBILITY',
      reason: `Application service '${sName}' connects to relational database '${tName}' using valid SQL protocol.`,
      recommendation: 'Maintain connection pooling (e.g. PgBouncer) for high-scale concurrency.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['source.layer = APPLICATION', 'target.layer = DATA', 'protocol = SQL'],
    });
  }
  // Explicit Compatibility Rule 2: Application Service -> Document Database (MongoDB)
  else if (!sInfo.is_client && isDocDb && ['REST', 'TCP', 'CUSTOM', 'MONGODB'].includes(proto)) {
    issues.push({
      rule_id: 'compatible-application-to-document-db',
      title: 'Compatible Application to Document Database',
      severity: 'INFO',
      decision: 'ALLOW',
      category: 'COMPATIBILITY',
      reason: `Application service '${sName}' connects to document database '${tName}' using valid wire protocol.`,
      recommendation: 'Ensure index optimization for queried fields.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['target_type = document_db', 'protocol_valid = true'],
    });
  }

  if (proto === 'SQL' && !tInfo.is_relational && !tInfo.is_database) {
    issues.push({
      rule_id: 'PROTO-SQL-MISMATCH',
      title: 'Invalid SQL protocol destination',
      severity: 'BLOCKED',
      decision: 'BLOCK',
      category: 'PROTOCOL',
      reason: `Component '${tName}' is not a relational database and does not process SQL dialect queries.`,
      recommendation: `Use a supported protocol for ${tName} (e.g. ${recommended_protocols.join(' / ') || 'REST'}).`,
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['protocol = SQL', 'target_is_not_relational = true'],
      quick_fix: {
        action_type: 'CHANGE_PROTOCOL',
        label: `Change to ${recommended_protocols[0] || 'REST'}`,
        description: 'Switches protocol to match destination capability.',
        recommended_protocol: recommended_protocols[0] || 'REST',
      },
    });
  } else if (proto === 'KAFKA' && (tInfo.is_relational || !tInfo.is_messaging)) {
    issues.push({
      rule_id: 'PROTO-KAFKA-MISMATCH',
      title: 'Invalid Kafka protocol destination',
      severity: 'BLOCKED',
      decision: 'BLOCK',
      category: 'PROTOCOL',
      reason: `Kafka is not a valid direct database query protocol. Component '${tName}' is not a Kafka message broker or stream endpoint.`,
      recommendation: `Target a Kafka broker or use ${recommended_protocols.join(' / ') || 'SQL/REST'}.`,
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['protocol = Kafka', 'target_is_not_messaging = true'],
    });
  } else if (proto === 'REST' && tInfo.is_relational && !sInfo.is_client) {
    issues.push({
      rule_id: 'PROTO-REST-RELATIONAL-MISMATCH',
      title: 'Relational database requires SQL protocol',
      severity: 'BLOCKED',
      decision: 'BLOCK',
      category: 'PROTOCOL',
      reason: `Relational databases do not expose native REST endpoints. Relational database '${tName}' requires SQL protocol for direct backend access.`,
      recommendation: 'Use SQL protocol for backend database access or insert an API service.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['protocol = REST', 'target_is_relational_db = true'],
      quick_fix: {
        action_type: 'CHANGE_PROTOCOL',
        label: 'Change to SQL',
        description: 'Sets connection protocol to SQL.',
        recommended_protocol: 'SQL',
      },
    });
  }

  // 5. Client Direct to Message Broker (HIGH_RISK Warning)
  if (sInfo.is_client && tInfo.is_messaging) {
    issues.push({
      rule_id: 'SEC-INTERNET-BROKER-001',
      title: 'Public client direct to message broker',
      severity: 'HIGH_RISK',
      decision: 'ALLOW_WITH_WARNING',
      category: 'SECURITY',
      reason: `Exposing message broker '${tName}' directly to client apps introduces DoS risks and bypasses message schema validation.`,
      recommendation: 'Use an Ingestion API Gateway or Webhook Proxy to publish events.',
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: ['source.layer = PRESENTATION', 'target.category = messaging'],
      quick_fix: {
        action_type: 'INSERT_INTERMEDIARY',
        label: 'Insert Ingestion Gateway',
        description: 'Places an Ingress API Gateway in front of the message broker.',
        intermediary_component: 'api-gateway',
        recommended_protocol: 'HTTPS',
      },
    });
  }

  // 6. Cross-Cloud Dependency Warning
  const sCloud = source.data?.cloudProvider;
  const tCloud = target.data?.cloudProvider;
  if (sCloud && tCloud && sCloud !== 'generic' && tCloud !== 'generic' && sCloud !== tCloud) {
    issues.push({
      rule_id: 'CLOUD-CROSS-DEPENDENCY-001',
      title: 'Cross-Cloud Managed Dependency',
      severity: 'WARNING',
      decision: 'ALLOW_WITH_WARNING',
      category: 'CLOUD',
      reason: `Workload in ${sCloud.toUpperCase()} (${sName}) directly connects to a service in ${tCloud.toUpperCase()} (${tName}). This introduces cross-cloud latency and egress costs.`,
      recommendation: `If multi-cloud is not strictly required, use native managed equivalents in ${sCloud.toUpperCase()}.`,
      affected_nodes: [source.id, target.id],
      affected_edges: [],
      evidence: [`source.cloud = ${sCloud}`, `target.cloud = ${tCloud}`],
    });
  }

  const hasBlocks = issues.some((i) => i.decision === 'BLOCK');
  const hasWarnings = issues.some((i) => i.decision === 'ALLOW_WITH_WARNING');

  let decision: ValidationDecision = 'ALLOW';
  let severity: ValidationSeverity = 'INFO';
  let is_valid = true;

  if (hasBlocks) {
    decision = 'BLOCK';
    severity = 'BLOCKED';
    is_valid = false;
  } else if (hasWarnings) {
    decision = 'ALLOW_WITH_WARNING';
    severity = 'WARNING';
    is_valid = true;
  }

  return {
    decision,
    severity,
    is_valid,
    issues,
    recommended_protocols,
    recommended_path,
    quick_fix: quick_fix || issues[0]?.quick_fix,
    source_id: source.id,
    target_id: target.id,
    protocol,
  };
}

/**
 * Validates the complete graph locally.
 */
export function validateLocalGraph(nodes: FreeNode[], edges: FreeEdge[]): GraphValidationResult {
  const issues: ValidationIssue[] = [];
  const spofs: string[] = [];
  const bottlenecks: Array<{ node_id: string; name: string; in_degree: number; reason: string }> = [];
  const circular_dependencies: string[][] = [];
  const detected_patterns: Array<{ id: string; name: string; confidence: string; description: string }> = [];

  if (nodes.length === 0) {
    return {
      status: 'INSUFFICIENT_INFORMATION',
      is_valid: true,
      decision: 'ALLOW',
      issues: [],
      spofs: [],
      bottlenecks: [],
      circular_dependencies: [],
      summary: {
        total_nodes: 0,
        total_edges: 0,
        total_issues: 0,
        blocked_count: 0,
        high_risk_count: 0,
        warning_count: 0,
        info_count: 0,
        detected_patterns: [],
      },
      detected_patterns: [],
    };
  }

  const nodeMap = new Map<string, FreeNode>();
  const inDegree = new Map<string, number>();
  const outDegree = new Map<string, number>();

  for (const n of nodes) {
    nodeMap.set(n.id, n);
    inDegree.set(n.id, 0);
    outDegree.set(n.id, 0);
  }

  // Validate edges
  for (const edge of edges) {
    const sNode = nodeMap.get(edge.source);
    const tNode = nodeMap.get(edge.target);

    if (!sNode || !tNode) {
      issues.push({
        rule_id: 'GRAPH-BROKEN-EDGE',
        title: 'Broken connection reference',
        severity: 'BLOCKED',
        decision: 'BLOCK',
        category: 'TOPOLOGY',
        reason: `Connection connects to non-existent component.`,
        recommendation: 'Remove severed connection.',
        affected_nodes: [],
        affected_edges: [edge.id],
        evidence: [`edge_id = ${edge.id}`],
      });
      continue;
    }

    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    outDegree.set(edge.source, (outDegree.get(edge.source) || 0) + 1);

    const protocol =
      typeof edge.data?.protocol === 'string'
        ? edge.data.protocol
        : typeof edge.label === 'string'
        ? edge.label
        : undefined;

    const connRes = validateLocalConnection(sNode, tNode, protocol);
    for (const issue of connRes.issues) {
      issue.affected_edges.push(edge.id);
      issues.push(issue);
    }
  }

  // SPOF & Bottlenecks
  for (const [nodeId, n] of nodeMap.entries()) {
    const sInfo = resolveComponentSemantics(n);
    const inDeg = inDegree.get(nodeId) || 0;

    if (sInfo.is_database && inDeg >= 2) {
      spofs.push(nodeId);
      issues.push({
        rule_id: 'SPOF-PRIMARY-DATABASE',
        title: `Single Point of Failure: ${n.data?.name || nodeId}`,
        severity: 'WARNING',
        decision: 'ALLOW_WITH_WARNING',
        category: 'RELIABILITY',
        reason: `Database '${n.data?.name || nodeId}' serves ${inDeg} components without an explicitly modeled replica.`,
        recommendation: 'Add a read-replica or Multi-AZ failover cluster.',
        affected_nodes: [nodeId],
        affected_edges: [],
        evidence: [`dependent_count = ${inDeg}`],
        quick_fix: {
          action_type: 'ADD_REPLICA',
          label: 'Add Read Replica',
          description: 'Adds a replica node for high availability.',
        },
      });
    }

    if (inDeg >= 4) {
      bottlenecks.push({
        node_id: nodeId,
        name: n.data?.name || nodeId,
        in_degree: inDeg,
        reason: `High fan-in: ${inDeg} incoming connections directly converge here.`,
      });
    }
  }

  // Patterns
  const categories = new Set(nodes.map((n) => n.data?.category));
  if (categories.has('client') && categories.has('database')) {
    detected_patterns.push({
      id: 'PAT-3TIER',
      name: '3-Tier Web Architecture',
      confidence: 'HIGH',
      description: 'Presentation client tier communicates with application and persistent datastores.',
    });
  }

  const blocked_count = issues.filter((i) => i.severity === 'BLOCKED').length;
  const high_risk_count = issues.filter((i) => i.severity === 'HIGH_RISK').length;
  const warning_count = issues.filter((i) => i.severity === 'WARNING').length;
  const info_count = issues.filter((i) => i.severity === 'INFO').length;

  let status: ArchitectureStatus = 'ARCHITECTURALLY_SOUND';
  let decision: ValidationDecision = 'ALLOW';
  let is_valid = true;

  if (blocked_count > 0) {
    status = 'BLOCKED';
    decision = 'BLOCK';
    is_valid = false;
  } else if (high_risk_count > 0) {
    status = 'HIGH_RISK';
    decision = 'ALLOW_WITH_WARNING';
    is_valid = true;
  } else if (warning_count > 0) {
    status = 'WARNINGS';
    decision = 'ALLOW_WITH_WARNING';
    is_valid = true;
  }

  return {
    status,
    is_valid,
    decision,
    issues,
    spofs,
    bottlenecks,
    circular_dependencies,
    summary: {
      total_nodes: nodes.length,
      total_edges: edges.length,
      total_issues: issues.length,
      blocked_count,
      high_risk_count,
      warning_count,
      info_count,
      detected_patterns: detected_patterns.map((p) => p.name),
    },
    detected_patterns,
  };
}
