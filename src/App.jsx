import { useState, useCallback, useMemo, useEffect, useRef } from "react";

/* ════════════════════════════════════════════════════════════
   NetLab Pro — Interactive Network Engineering Labs
   Covers 22 networking concepts + 1 integration capstone
   ════════════════════════════════════════════════════════════ */

// ─── Color Palette & Design Tokens ───
const T = {
  bg: "#0a0e17",
  surface: "#111827",
  surfaceAlt: "#1a2235",
  border: "#1e2d4a",
  borderHi: "#2a4a7f",
  text: "#c8d6e5",
  textDim: "#5a6e87",
  textBright: "#e8f0fe",
  accent: "#00e5a0",
  accentDim: "#00e5a033",
  warn: "#f59e0b",
  warnDim: "#f59e0b22",
  err: "#ef4444",
  errDim: "#ef444422",
  blue: "#3b82f6",
  blueDim: "#3b82f622",
  purple: "#a78bfa",
  purpleDim: "#a78bfa22",
  cyan: "#22d3ee",
  cyanDim: "#22d3ee22",
  orange: "#fb923c",
};

const font = `'JetBrains Mono', 'Fira Code', 'SF Mono', 'Consolas', monospace`;
const fontSans = `'DM Sans', 'Segoe UI', system-ui, sans-serif`;

// ─── Inject Fonts ───
const StyleTag = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: ${T.bg}; }
    ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: ${T.borderHi}; }
    @keyframes pulse { 0%,100%{opacity:.6} 50%{opacity:1} }
    @keyframes slideIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
    @keyframes glow { 0%,100%{box-shadow:0 0 5px ${T.accentDim}} 50%{box-shadow:0 0 20px ${T.accentDim}} }
    @keyframes packetMove { 0%{offset-distance:0%} 100%{offset-distance:100%} }
  `}</style>
);

// ─── Icon Components ───
const Icons = {
  Router: ({ size = 24, color = T.accent }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" /><path d="M12 3v4m0 10v4M3 12h4m10 0h4" />
      <circle cx="12" cy="12" r="3" fill={color} opacity=".3" />
    </svg>
  ),
  Switch: ({ size = 24, color = T.blue }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <circle cx="6" cy="12" r="1.5" fill={color} /><circle cx="10" cy="12" r="1.5" fill={color} />
      <circle cx="14" cy="12" r="1.5" fill={color} /><circle cx="18" cy="12" r="1.5" fill={color} />
    </svg>
  ),
  Server: ({ size = 24, color = T.purple }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <rect x="3" y="2" width="18" height="6" rx="1.5" /><rect x="3" y="10" width="18" height="6" rx="1.5" />
      <rect x="3" y="18" width="18" height="4" rx="1.5" />
      <circle cx="7" cy="5" r="1" fill={color} /><circle cx="7" cy="13" r="1" fill={color} />
    </svg>
  ),
  Firewall: ({ size = 24, color = T.err }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M3 15h18M9 3v18M15 3v18" strokeDasharray="2 2" />
    </svg>
  ),
  Wireless: ({ size = 24, color = T.cyan }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <path d="M12 20h.01" strokeWidth="3" strokeLinecap="round" />
      <path d="M8.5 16.5a5 5 0 017 0" /><path d="M5 13a9 9 0 0114 0" /><path d="M1.5 9.5a14 14 0 0121 0" />
    </svg>
  ),
  Lock: ({ size = 24, color = T.warn }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 118 0v4" />
    </svg>
  ),
  Cloud: ({ size = 24, color = T.textDim }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <path d="M18 10a4 4 0 00-7.46-2A6 6 0 106 18h12a4 4 0 000-8z" />
    </svg>
  ),
  Check: ({ size = 16, color = T.accent }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="2">
      <path d="M3 8l3.5 3.5L13 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: ({ size = 16, color = T.err }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="2">
      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
    </svg>
  ),
  Arrow: ({ size = 16, color = T.textDim }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5">
      <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  PC: ({ size = 24, color = T.text }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="12" rx="2" /><path d="M8 19h8M12 15v4" />
    </svg>
  ),
  Globe: ({ size = 24, color = T.accent }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10A15.3 15.3 0 0112 2z" />
    </svg>
  ),
  Tunnel: ({ size = 24, color = T.orange }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
      <path d="M4 12c0-4.4 3.6-8 8-8s8 3.6 8 8" /><path d="M7 12c0-2.8 2.2-5 5-5s5 2.2 5 5" />
      <path d="M10 12a2 2 0 014 0" /><rect x="3" y="12" width="18" height="6" rx="1" opacity=".2" fill={color} />
    </svg>
  ),
};

// ─── Topic Data ───
const TOPICS = [
  {
    id: "vlans", group: "Layer 2", title: "VLANs",
    icon: "Switch", color: T.blue,
    subtitle: "Virtual LAN Segmentation",
    overview: "VLANs logically segment a physical network into separate broadcast domains. Each VLAN acts as an independent LAN, improving security, performance, and manageability. Trunk links carry traffic for multiple VLANs between switches using 802.1Q tagging.",
    keyPoints: [
      "VLANs separate broadcast domains on a single switch",
      "Access ports belong to one VLAN; trunk ports carry multiple VLANs",
      "802.1Q adds a 4-byte tag to Ethernet frames on trunks",
      "Native VLAN traffic is untagged on 802.1Q trunks",
      "Inter-VLAN routing requires a Layer 3 device",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC mode", prompt: "Switch>" },
      { cmd: "configure terminal", desc: "Enter global configuration mode", prompt: "Switch#" },
      { cmd: "vlan 10", desc: "Create VLAN 10", prompt: "Switch(config)#" },
      { cmd: "name SALES", desc: "Name the VLAN 'SALES'", prompt: "Switch(config-vlan)#" },
      { cmd: "exit", desc: "Return to global config", prompt: "Switch(config-vlan)#" },
      { cmd: "vlan 20", desc: "Create VLAN 20", prompt: "Switch(config)#" },
      { cmd: "name ENGINEERING", desc: "Name the VLAN 'ENGINEERING'", prompt: "Switch(config-vlan)#" },
      { cmd: "exit", desc: "Return to global config", prompt: "Switch(config-vlan)#" },
      { cmd: "interface GigabitEthernet0/1", desc: "Select interface Gi0/1", prompt: "Switch(config)#" },
      { cmd: "switchport mode access", desc: "Set port as access mode", prompt: "Switch(config-if)#" },
      { cmd: "switchport access vlan 10", desc: "Assign port to VLAN 10", prompt: "Switch(config-if)#" },
      { cmd: "exit", desc: "Exit interface config", prompt: "Switch(config-if)#" },
      { cmd: "interface GigabitEthernet0/24", desc: "Select uplink interface", prompt: "Switch(config)#" },
      { cmd: "switchport mode trunk", desc: "Set port as trunk mode", prompt: "Switch(config-if)#" },
      { cmd: "switchport trunk allowed vlan 10,20", desc: "Allow VLANs 10 and 20 on trunk", prompt: "Switch(config-if)#" },
    ],
    quiz: [
      { q: "What IEEE standard defines VLAN tagging on trunk links?", opts: ["802.1D", "802.1Q", "802.3ad", "802.11"], a: 1 },
      { q: "How many bytes does an 802.1Q tag add to an Ethernet frame?", opts: ["2", "4", "8", "12"], a: 1 },
      { q: "Which port type carries traffic for multiple VLANs?", opts: ["Access port", "Trunk port", "Hybrid port", "Monitor port"], a: 1 },
    ],
  },
  {
    id: "stp", group: "Layer 2", title: "STP",
    icon: "Switch", color: T.blue,
    subtitle: "Spanning Tree Protocol",
    overview: "STP prevents Layer 2 loops by placing redundant ports into a blocking state. It elects a root bridge based on lowest Bridge ID, calculates shortest paths, and dynamically reconverges if topology changes occur. RSTP (802.1w) improves convergence time dramatically.",
    keyPoints: [
      "Root bridge elected by lowest Bridge ID (priority + MAC)",
      "Root ports: best path to root on non-root switches",
      "Designated ports: best port on each segment forwarding traffic",
      "Blocked ports prevent loops by not forwarding data",
      "RSTP converges in seconds vs. 30-50 seconds for classic STP",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC mode", prompt: "Switch>" },
      { cmd: "show spanning-tree", desc: "View current STP state and root bridge info", prompt: "Switch#" },
      { cmd: "configure terminal", desc: "Enter global configuration", prompt: "Switch#" },
      { cmd: "spanning-tree vlan 1 priority 4096", desc: "Set low priority to become root bridge", prompt: "Switch(config)#" },
      { cmd: "spanning-tree mode rapid-pvst", desc: "Enable Rapid PVST+ for faster convergence", prompt: "Switch(config)#" },
      { cmd: "interface GigabitEthernet0/1", desc: "Select an edge-facing interface", prompt: "Switch(config)#" },
      { cmd: "spanning-tree portfast", desc: "Enable PortFast for quick host access", prompt: "Switch(config-if)#" },
      { cmd: "spanning-tree bpduguard enable", desc: "Protect against rogue switches", prompt: "Switch(config-if)#" },
    ],
    quiz: [
      { q: "What determines the root bridge in STP?", opts: ["Highest MAC", "Lowest Bridge ID", "Highest priority", "Most ports"], a: 1 },
      { q: "What does PortFast do?", opts: ["Disables STP entirely", "Skips listening/learning on edge ports", "Increases STP priority", "Blocks BPDU frames"], a: 1 },
      { q: "Which STP version converges in seconds?", opts: ["STP 802.1D", "RSTP 802.1w", "MSTP 802.1s", "PVST+"], a: 1 },
    ],
  },
  {
    id: "lacp", group: "Layer 2", title: "LACP / EtherChannel",
    icon: "Switch", color: T.blue,
    subtitle: "Link Aggregation Control Protocol",
    overview: "LACP (802.3ad) bundles multiple physical links into a single logical channel, increasing bandwidth and providing redundancy. EtherChannel is Cisco's broader term for port bundling. LACP dynamically negotiates bundling between peers, while PAgP is Cisco-proprietary.",
    keyPoints: [
      "Bundles 2-8 physical links into one logical Port-Channel",
      "Increases aggregate bandwidth and provides link redundancy",
      "LACP uses active/passive modes for negotiation",
      "All member links must share speed, duplex, and VLAN config",
      "Load balancing can use src/dst MAC, IP, or port hashing",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Switch>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Switch#" },
      { cmd: "interface range GigabitEthernet0/1 - 2", desc: "Select physical interfaces to bundle", prompt: "Switch(config)#" },
      { cmd: "channel-group 1 mode active", desc: "Enable LACP active negotiation on group 1", prompt: "Switch(config-if-range)#" },
      { cmd: "exit", desc: "Exit interface range", prompt: "Switch(config-if-range)#" },
      { cmd: "interface Port-channel1", desc: "Configure the logical port-channel", prompt: "Switch(config)#" },
      { cmd: "switchport mode trunk", desc: "Set port-channel as trunk", prompt: "Switch(config-if)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Switch(config-if)#" },
      { cmd: "show etherchannel summary", desc: "Verify EtherChannel status", prompt: "Switch#" },
    ],
    quiz: [
      { q: "What IEEE standard defines LACP?", opts: ["802.1Q", "802.1D", "802.3ad", "802.11ac"], a: 2 },
      { q: "How many links can a single EtherChannel bundle?", opts: ["2", "4", "8", "16"], a: 2 },
      { q: "Which LACP mode actively initiates negotiation?", opts: ["Passive", "Active", "Desirable", "Auto"], a: 1 },
    ],
  },
  {
    id: "ospf", group: "Layer 3 Routing", title: "OSPF",
    icon: "Router", color: T.accent,
    subtitle: "Open Shortest Path First",
    overview: "OSPF is a link-state interior gateway protocol that uses Dijkstra's SPF algorithm to find the shortest path. Routers build a complete topology map via LSA flooding within areas. Area 0 (backbone) connects all other areas in a hierarchical design.",
    keyPoints: [
      "Link-state protocol — every router knows the full topology",
      "Uses cost metric based on interface bandwidth",
      "Area 0 is the backbone; all areas must connect to it",
      "DR/BDR elected on multi-access networks to reduce LSA flooding",
      "Supports VLSM and CIDR for efficient addressing",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "router ospf 1", desc: "Start OSPF process ID 1", prompt: "Router(config)#" },
      { cmd: "router-id 1.1.1.1", desc: "Set unique router ID", prompt: "Router(config-router)#" },
      { cmd: "network 10.0.1.0 0.0.0.255 area 0", desc: "Advertise 10.0.1.0/24 in area 0", prompt: "Router(config-router)#" },
      { cmd: "network 10.0.2.0 0.0.0.255 area 1", desc: "Advertise 10.0.2.0/24 in area 1", prompt: "Router(config-router)#" },
      { cmd: "passive-interface GigabitEthernet0/2", desc: "Stop OSPF hellos on LAN-facing port", prompt: "Router(config-router)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-router)#" },
      { cmd: "show ip ospf neighbor", desc: "Verify OSPF adjacencies", prompt: "Router#" },
      { cmd: "show ip route ospf", desc: "View OSPF-learned routes", prompt: "Router#" },
    ],
    quiz: [
      { q: "What algorithm does OSPF use to compute shortest paths?", opts: ["Bellman-Ford", "Dijkstra SPF", "DUAL", "Distance Vector"], a: 1 },
      { q: "Which OSPF area must all other areas connect to?", opts: ["Area 1", "Area 51", "Area 0", "Area 255"], a: 2 },
      { q: "What role reduces LSA flooding on multi-access networks?", opts: ["ABR", "ASBR", "DR/BDR", "Stub router"], a: 2 },
    ],
  },
  {
    id: "bgp", group: "Layer 3 Routing", title: "BGP",
    icon: "Globe", color: T.accent,
    subtitle: "Border Gateway Protocol",
    overview: "BGP is the exterior gateway protocol that glues the internet together. It exchanges routing information between autonomous systems (AS) using TCP port 179. BGP makes policy-based routing decisions using path attributes rather than simple metrics like hop count.",
    keyPoints: [
      "Path-vector protocol operating between autonomous systems",
      "Uses TCP port 179 for reliable peer sessions",
      "eBGP between different AS numbers; iBGP within the same AS",
      "Selects best path using attributes: weight, local-pref, AS-path, MED",
      "Full internet routing table contains 900k+ prefixes",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "router bgp 65001", desc: "Start BGP with AS number 65001", prompt: "Router(config)#" },
      { cmd: "bgp router-id 1.1.1.1", desc: "Set BGP router ID", prompt: "Router(config-router)#" },
      { cmd: "neighbor 203.0.113.1 remote-as 65002", desc: "Configure eBGP neighbor in AS 65002", prompt: "Router(config-router)#" },
      { cmd: "network 198.51.100.0 mask 255.255.255.0", desc: "Advertise prefix to BGP peers", prompt: "Router(config-router)#" },
      { cmd: "neighbor 203.0.113.1 route-map OUTBOUND out", desc: "Apply outbound route policy", prompt: "Router(config-router)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-router)#" },
      { cmd: "show ip bgp summary", desc: "Verify BGP session status", prompt: "Router#" },
      { cmd: "show ip bgp", desc: "View the BGP routing table", prompt: "Router#" },
    ],
    quiz: [
      { q: "What TCP port does BGP use?", opts: ["80", "179", "520", "1985"], a: 1 },
      { q: "What type of protocol is BGP classified as?", opts: ["Link-state", "Distance-vector", "Path-vector", "Hybrid"], a: 2 },
      { q: "eBGP peers are in __ autonomous systems.", opts: ["The same", "Different", "Overlapping", "Nested"], a: 1 },
    ],
  },
  {
    id: "as", group: "Layer 3 Routing", title: "Autonomous Systems",
    icon: "Globe", color: T.accent,
    subtitle: "AS Design & Peering",
    overview: "An Autonomous System (AS) is a collection of IP networks under a single administrative domain with a unified routing policy. Each AS is identified by an ASN (Autonomous System Number). ASes peer with each other using BGP at Internet Exchange Points (IXPs) or private interconnects.",
    keyPoints: [
      "2-byte ASNs: 1–65535 (public: 1–64511, private: 64512–65534)",
      "4-byte ASNs extend the range to over 4 billion",
      "ISPs, large enterprises, and content providers operate ASes",
      "Peering: two ASes exchange traffic directly (settlement-free or paid)",
      "Transit: an AS pays an upstream provider to reach the global table",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "router bgp 64512", desc: "Start BGP with private ASN 64512", prompt: "Router(config)#" },
      { cmd: "neighbor 10.0.0.1 remote-as 64513", desc: "Peer with adjacent AS 64513", prompt: "Router(config-router)#" },
      { cmd: "neighbor 10.0.0.1 description PEER-IXPOINT", desc: "Document the peering link", prompt: "Router(config-router)#" },
      { cmd: "address-family ipv4 unicast", desc: "Enter IPv4 address family", prompt: "Router(config-router)#" },
      { cmd: "network 192.168.0.0 mask 255.255.0.0", desc: "Originate your AS prefix", prompt: "Router(config-router-af)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-router-af)#" },
      { cmd: "show ip bgp summary", desc: "Verify AS peering sessions", prompt: "Router#" },
    ],
    quiz: [
      { q: "What range are private ASNs in 2-byte format?", opts: ["1–1023", "64512–65534", "1–64511", "65535 only"], a: 1 },
      { q: "What protocol do ASes use to exchange routes?", opts: ["OSPF", "EIGRP", "BGP", "RIP"], a: 2 },
      { q: "Where do ISPs commonly peer directly?", opts: ["Data centers", "IXPs", "Branch offices", "Cloud only"], a: 1 },
    ],
  },
  {
    id: "dhcp", group: "IP Services", title: "DHCP",
    icon: "Server", color: T.purple,
    subtitle: "Dynamic Host Configuration Protocol",
    overview: "DHCP automatically assigns IP addresses and network parameters to hosts via a four-step DORA process: Discover, Offer, Request, Acknowledge. The server maintains a pool of available addresses and tracks leases. DHCP relay agents forward requests across subnets.",
    keyPoints: [
      "DORA: Discover → Offer → Request → Acknowledge",
      "Operates on UDP ports 67 (server) and 68 (client)",
      "Assigns IP, subnet mask, default gateway, DNS servers",
      "Lease time determines how long a host keeps its address",
      "ip helper-address forwards broadcasts across subnets",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "ip dhcp pool LAN_POOL", desc: "Create a DHCP address pool", prompt: "Router(config)#" },
      { cmd: "network 192.168.10.0 255.255.255.0", desc: "Define the pool's subnet", prompt: "Router(dhcp-config)#" },
      { cmd: "default-router 192.168.10.1", desc: "Set the default gateway for clients", prompt: "Router(dhcp-config)#" },
      { cmd: "dns-server 8.8.8.8 8.8.4.4", desc: "Assign DNS servers to clients", prompt: "Router(dhcp-config)#" },
      { cmd: "lease 7", desc: "Set lease duration to 7 days", prompt: "Router(dhcp-config)#" },
      { cmd: "exit", desc: "Exit DHCP config", prompt: "Router(dhcp-config)#" },
      { cmd: "ip dhcp excluded-address 192.168.10.1 192.168.10.10", desc: "Exclude addresses for static devices", prompt: "Router(config)#" },
      { cmd: "interface GigabitEthernet0/1", desc: "Enter interface facing remote subnet", prompt: "Router(config)#" },
      { cmd: "ip helper-address 192.168.10.1", desc: "Relay DHCP requests to the server", prompt: "Router(config-if)#" },
    ],
    quiz: [
      { q: "What are the four DHCP steps in order?", opts: ["DORA", "DROA", "ORDA", "ROAD"], a: 0 },
      { q: "Which UDP port does the DHCP server listen on?", opts: ["53", "67", "68", "161"], a: 1 },
      { q: "What command relays DHCP across subnets?", opts: ["ip forward-protocol", "ip helper-address", "dhcp relay enable", "ip bootp-relay"], a: 1 },
    ],
  },
  {
    id: "dns", group: "IP Services", title: "DNS",
    icon: "Globe", color: T.purple,
    subtitle: "Domain Name System",
    overview: "DNS translates human-readable domain names into IP addresses. It uses a hierarchical, distributed database of name servers. Queries flow through recursive resolvers to authoritative servers. Common record types include A (IPv4), AAAA (IPv6), MX (mail), CNAME (alias), and PTR (reverse).",
    keyPoints: [
      "Hierarchical: Root → TLD (.com) → Authoritative (example.com)",
      "A record maps name to IPv4; AAAA maps to IPv6",
      "CNAME creates an alias; MX directs mail; PTR does reverse lookups",
      "Uses UDP port 53 for queries; TCP 53 for zone transfers",
      "TTL controls how long resolvers cache a record",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "ip dns server", desc: "Enable the router as a DNS server", prompt: "Router(config)#" },
      { cmd: "ip host webserver.lab.local 10.0.1.100", desc: "Create a static A-record entry", prompt: "Router(config)#" },
      { cmd: "ip host mailserver.lab.local 10.0.1.200", desc: "Create another static host entry", prompt: "Router(config)#" },
      { cmd: "ip name-server 8.8.8.8", desc: "Configure upstream DNS forwarder", prompt: "Router(config)#" },
      { cmd: "ip domain-lookup", desc: "Enable DNS resolution on the router", prompt: "Router(config)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config)#" },
      { cmd: "show hosts", desc: "Verify DNS host table entries", prompt: "Router#" },
    ],
    quiz: [
      { q: "What DNS record type maps a name to an IPv4 address?", opts: ["MX", "CNAME", "A", "PTR"], a: 2 },
      { q: "What port does DNS primarily use?", opts: ["22", "53", "80", "443"], a: 1 },
      { q: "What DNS record type handles email routing?", opts: ["A", "MX", "NS", "SOA"], a: 1 },
    ],
  },
  {
    id: "nat", group: "IP Services", title: "NAT / PAT",
    icon: "Router", color: T.purple,
    subtitle: "Network Address Translation",
    overview: "NAT translates private IP addresses to public IPs, enabling internet access from private networks. Static NAT maps one-to-one; Dynamic NAT maps from a pool; PAT (Port Address Translation, or NAT overload) maps many private IPs to a single public IP using unique port numbers.",
    keyPoints: [
      "Static NAT: one private IP ↔ one public IP (servers)",
      "Dynamic NAT: pool of public IPs shared among hosts",
      "PAT/Overload: many-to-one using port numbers to distinguish flows",
      "Inside local/global vs outside local/global address concepts",
      "PAT is the most common form — used in most home routers",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "interface GigabitEthernet0/0", desc: "Select inside (LAN) interface", prompt: "Router(config)#" },
      { cmd: "ip nat inside", desc: "Mark as NAT inside interface", prompt: "Router(config-if)#" },
      { cmd: "exit", desc: "Exit interface config", prompt: "Router(config-if)#" },
      { cmd: "interface GigabitEthernet0/1", desc: "Select outside (WAN) interface", prompt: "Router(config)#" },
      { cmd: "ip nat outside", desc: "Mark as NAT outside interface", prompt: "Router(config-if)#" },
      { cmd: "exit", desc: "Exit interface config", prompt: "Router(config-if)#" },
      { cmd: "access-list 1 permit 192.168.1.0 0.0.0.255", desc: "Define which hosts can be translated", prompt: "Router(config)#" },
      { cmd: "ip nat inside source list 1 interface GigabitEthernet0/1 overload", desc: "Enable PAT using outside interface IP", prompt: "Router(config)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config)#" },
      { cmd: "show ip nat translations", desc: "View active NAT translation table", prompt: "Router#" },
    ],
    quiz: [
      { q: "PAT distinguishes internal hosts using what?", opts: ["MAC addresses", "VLAN tags", "Port numbers", "TTL values"], a: 2 },
      { q: "Which NAT type maps many private IPs to one public IP?", opts: ["Static NAT", "Dynamic NAT", "PAT/Overload", "Twice NAT"], a: 2 },
      { q: "What keyword enables PAT on a Cisco router?", opts: ["translate", "overload", "pat-enable", "multiplex"], a: 1 },
    ],
  },
  {
    id: "ipv6", group: "IP Services", title: "IPv6",
    icon: "Globe", color: T.purple,
    subtitle: "Internet Protocol Version 6",
    overview: "IPv6 uses 128-bit addresses (vs. IPv4's 32-bit) to provide a vastly larger address space. It simplifies headers, eliminates NAT in most cases, and supports auto-configuration via SLAAC. Addresses are written as eight groups of four hex digits separated by colons.",
    keyPoints: [
      "128-bit addresses: ~3.4 × 10³⁸ possible addresses",
      "Format: 2001:0db8:85a3:0000:0000:8a2e:0370:7334",
      "SLAAC allows hosts to self-configure without DHCP",
      "Link-local addresses (fe80::/10) used for neighbor discovery",
      "No broadcast — uses multicast and anycast instead",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "ipv6 unicast-routing", desc: "Enable IPv6 routing globally", prompt: "Router(config)#" },
      { cmd: "interface GigabitEthernet0/0", desc: "Select interface", prompt: "Router(config)#" },
      { cmd: "ipv6 address 2001:db8:1::1/64", desc: "Assign IPv6 global unicast address", prompt: "Router(config-if)#" },
      { cmd: "ipv6 address fe80::1 link-local", desc: "Set a specific link-local address", prompt: "Router(config-if)#" },
      { cmd: "no shutdown", desc: "Activate the interface", prompt: "Router(config-if)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-if)#" },
      { cmd: "show ipv6 interface brief", desc: "Verify IPv6 addresses on all interfaces", prompt: "Router#" },
      { cmd: "show ipv6 route", desc: "View IPv6 routing table", prompt: "Router#" },
    ],
    quiz: [
      { q: "How many bits are in an IPv6 address?", opts: ["32", "64", "128", "256"], a: 2 },
      { q: "What does SLAAC stand for?", opts: ["Static Local Address Auto Config", "Stateless Address Autoconfiguration", "Secure LAN Access Auto Connect", "Standard Address Allocation Control"], a: 1 },
      { q: "What replaces broadcast in IPv6?", opts: ["Unicast only", "Multicast & Anycast", "Broadcast v2", "Flooding"], a: 1 },
    ],
  },
  {
    id: "mpls", group: "WAN & Tunneling", title: "MPLS",
    icon: "Tunnel", color: T.orange,
    subtitle: "Multiprotocol Label Switching",
    overview: "MPLS forwards packets using short labels rather than long IP lookups, enabling fast, flexible traffic engineering. Label Switch Routers (LSRs) push, swap, and pop labels along Label Switched Paths (LSPs). MPLS underpins VPN services, traffic engineering, and QoS across service provider networks.",
    keyPoints: [
      "Labels inserted between L2 and L3 headers (shim header)",
      "LER (Label Edge Router) pushes/pops labels at network edges",
      "LSR (Label Switch Router) swaps labels in the core",
      "LSP (Label Switched Path): the path a labeled packet follows",
      "Enables L3 VPN (MPLS VPN) and traffic engineering (MPLS-TE)",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "mpls ip", desc: "Enable MPLS globally", prompt: "Router(config)#" },
      { cmd: "mpls label protocol ldp", desc: "Use LDP for label distribution", prompt: "Router(config)#" },
      { cmd: "interface GigabitEthernet0/0", desc: "Select core-facing interface", prompt: "Router(config)#" },
      { cmd: "mpls ip", desc: "Enable MPLS on this interface", prompt: "Router(config-if)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-if)#" },
      { cmd: "show mpls ldp neighbor", desc: "Verify LDP neighbor adjacencies", prompt: "Router#" },
      { cmd: "show mpls forwarding-table", desc: "View MPLS label forwarding table (LFIB)", prompt: "Router#" },
    ],
    quiz: [
      { q: "Where is the MPLS label inserted in a frame?", opts: ["Before L2 header", "Between L2 and L3", "After L3 header", "In the payload"], a: 1 },
      { q: "What does LDP stand for?", opts: ["Label Distribution Protocol", "Link Data Protocol", "Local Delivery Path", "Layer Distribution Process"], a: 0 },
      { q: "What MPLS router pushes the initial label?", opts: ["LSR", "LER/PE", "P router", "CE router"], a: 1 },
    ],
  },
  {
    id: "gre", group: "WAN & Tunneling", title: "GRE Tunnels",
    icon: "Tunnel", color: T.orange,
    subtitle: "Generic Routing Encapsulation",
    overview: "GRE encapsulates packets inside IP, creating point-to-point virtual tunnels over any IP network. It can carry multicast and routing protocol traffic (unlike basic IPSec). GRE adds a 24-byte header and is often combined with IPSec for encryption since GRE itself provides no security.",
    keyPoints: [
      "Encapsulates virtually any Layer 3 protocol inside IP",
      "Supports multicast — can run OSPF/EIGRP over the tunnel",
      "Adds 24 bytes of overhead (4 GRE + 20 new IP header)",
      "No encryption by default — pair with IPSec for security",
      "Uses protocol number 47 in the outer IP header",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "interface Tunnel0", desc: "Create tunnel interface", prompt: "Router(config)#" },
      { cmd: "ip address 10.255.0.1 255.255.255.252", desc: "Assign tunnel IP address", prompt: "Router(config-if)#" },
      { cmd: "tunnel source GigabitEthernet0/0", desc: "Set tunnel source (local public interface)", prompt: "Router(config-if)#" },
      { cmd: "tunnel destination 203.0.113.2", desc: "Set remote tunnel endpoint IP", prompt: "Router(config-if)#" },
      { cmd: "tunnel mode gre ip", desc: "Specify GRE over IP encapsulation", prompt: "Router(config-if)#" },
      { cmd: "ip mtu 1476", desc: "Reduce MTU to account for GRE overhead", prompt: "Router(config-if)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-if)#" },
      { cmd: "show interface Tunnel0", desc: "Verify tunnel status", prompt: "Router#" },
    ],
    quiz: [
      { q: "How many bytes of overhead does GRE add?", opts: ["4", "8", "20", "24"], a: 3 },
      { q: "What IP protocol number identifies GRE?", opts: ["6", "17", "47", "50"], a: 2 },
      { q: "What can GRE carry that basic IPSec tunnels cannot?", opts: ["Encrypted data", "Multicast traffic", "TCP segments", "IPv4 packets"], a: 1 },
    ],
  },
  {
    id: "tunneling", group: "WAN & Tunneling", title: "Network Tunneling",
    icon: "Tunnel", color: T.orange,
    subtitle: "Encapsulation & Overlay Networks",
    overview: "Network tunneling encapsulates one protocol inside another to traverse incompatible or insecure networks. Common types include GRE, IPSec, VXLAN, L2TP, and 6to4/6in4 for IPv6 transition. Tunnels create logical point-to-point or multipoint connections over shared infrastructure.",
    keyPoints: [
      "GRE: general-purpose IP-in-IP, no encryption",
      "IPSec: encrypts and authenticates; tunnel or transport mode",
      "VXLAN: L2 over L3 for data center overlay networks",
      "L2TP: carries PPP frames over IP for VPN access",
      "6to4 / 6in4: encapsulates IPv6 in IPv4 for transition",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "interface Tunnel1", desc: "Create an IPSec-protected tunnel", prompt: "Router(config)#" },
      { cmd: "ip address 172.16.0.1 255.255.255.252", desc: "Assign tunnel IP", prompt: "Router(config-if)#" },
      { cmd: "tunnel source 198.51.100.1", desc: "Set local endpoint", prompt: "Router(config-if)#" },
      { cmd: "tunnel destination 203.0.113.1", desc: "Set remote endpoint", prompt: "Router(config-if)#" },
      { cmd: "tunnel mode ipsec ipv4", desc: "Set tunnel mode to IPSec", prompt: "Router(config-if)#" },
      { cmd: "tunnel protection ipsec profile MY_PROFILE", desc: "Apply IPSec protection profile", prompt: "Router(config-if)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-if)#" },
      { cmd: "show crypto ipsec sa", desc: "Verify IPSec security associations", prompt: "Router#" },
    ],
    quiz: [
      { q: "Which tunnel type provides encryption natively?", opts: ["GRE", "IPSec", "VXLAN", "L2TP"], a: 1 },
      { q: "VXLAN is primarily used in what environment?", opts: ["Home networks", "Data centers", "WAN links", "Wireless"], a: 1 },
      { q: "6to4 tunneling encapsulates __ inside __.", opts: ["IPv4 in IPv6", "IPv6 in IPv4", "L2 in L3", "TCP in UDP"], a: 1 },
    ],
  },
  {
    id: "acls", group: "Security", title: "ACLs",
    icon: "Lock", color: T.warn,
    subtitle: "Access Control Lists",
    overview: "ACLs filter traffic based on packet attributes such as source/destination IP, protocol, and port numbers. Standard ACLs (1-99) filter by source IP only. Extended ACLs (100-199) can match on source, destination, protocol, and ports. ACLs are applied inbound or outbound on interfaces.",
    keyPoints: [
      "Standard ACLs: filter by source IP only (1-99, 1300-1999)",
      "Extended ACLs: match source, destination, protocol, ports (100-199)",
      "Implicit deny all at the end of every ACL",
      "Apply close to source (extended) or destination (standard)",
      "Named ACLs are easier to edit and manage than numbered",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "ip access-list extended BLOCK_TELNET", desc: "Create a named extended ACL", prompt: "Router(config)#" },
      { cmd: "deny tcp any any eq 23", desc: "Block Telnet traffic (port 23)", prompt: "Router(config-ext-nacl)#" },
      { cmd: "permit ip any any", desc: "Allow all other traffic", prompt: "Router(config-ext-nacl)#" },
      { cmd: "exit", desc: "Exit ACL config", prompt: "Router(config-ext-nacl)#" },
      { cmd: "interface GigabitEthernet0/0", desc: "Select the interface to apply ACL", prompt: "Router(config)#" },
      { cmd: "ip access-group BLOCK_TELNET in", desc: "Apply ACL inbound", prompt: "Router(config-if)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "Router(config-if)#" },
      { cmd: "show access-lists", desc: "Verify ACL entries and hit counts", prompt: "Router#" },
    ],
    quiz: [
      { q: "What is at the end of every ACL by default?", opts: ["Permit all", "Deny all", "Log all", "Drop and log"], a: 1 },
      { q: "Standard ACLs filter on what criteria?", opts: ["Source IP only", "Destination IP only", "Source and destination", "Protocol only"], a: 0 },
      { q: "Extended ACLs should be placed closest to the __.", opts: ["Destination", "Source", "Core", "Cloud"], a: 1 },
    ],
  },
  {
    id: "firewalls", group: "Security", title: "Firewalls",
    icon: "Firewall", color: T.warn,
    subtitle: "Stateful Inspection & Zone-Based Firewalls",
    overview: "Firewalls enforce security policies between network zones by inspecting and filtering traffic. Stateful firewalls track connection state (SYN, established) to make intelligent permit/deny decisions. Zone-Based Policy Firewalls (ZBF) on Cisco IOS group interfaces into security zones with inter-zone policies.",
    keyPoints: [
      "Stateless firewalls: simple packet filter (like ACLs)",
      "Stateful firewalls: track TCP/UDP session state",
      "ZBF: interfaces assigned to zones; policies between zone pairs",
      "NGFW: adds application awareness, IPS, URL filtering",
      "DMZ zone typically hosts public-facing servers",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "zone security INSIDE", desc: "Create inside security zone", prompt: "Router(config)#" },
      { cmd: "zone security OUTSIDE", desc: "Create outside security zone", prompt: "Router(config)#" },
      { cmd: "zone security DMZ", desc: "Create DMZ security zone", prompt: "Router(config)#" },
      { cmd: "class-map type inspect match-any ALLOWED", desc: "Define traffic class to inspect", prompt: "Router(config)#" },
      { cmd: "match protocol tcp", desc: "Match TCP traffic", prompt: "Router(config-cmap)#" },
      { cmd: "match protocol udp", desc: "Match UDP traffic", prompt: "Router(config-cmap)#" },
      { cmd: "match protocol icmp", desc: "Match ICMP (ping) traffic", prompt: "Router(config-cmap)#" },
      { cmd: "exit", desc: "Exit class-map config", prompt: "Router(config-cmap)#" },
      { cmd: "policy-map type inspect IN-TO-OUT", desc: "Create inspection policy map", prompt: "Router(config)#" },
      { cmd: "class type inspect ALLOWED", desc: "Reference the traffic class", prompt: "Router(config-pmap)#" },
      { cmd: "inspect", desc: "Enable stateful inspection for matched traffic", prompt: "Router(config-pmap-c)#" },
    ],
    quiz: [
      { q: "What advantage does a stateful firewall have over stateless?", opts: ["Faster processing", "Tracks connection state", "Lower cost", "No configuration needed"], a: 1 },
      { q: "In ZBF, traffic between zones requires what?", opts: ["An ACL", "A zone-pair policy", "A VLAN", "A NAT rule"], a: 1 },
      { q: "What zone typically hosts web servers?", opts: ["INSIDE", "OUTSIDE", "DMZ", "MGMT"], a: 2 },
    ],
  },
  {
    id: "ssh", group: "Security", title: "SSH & Remote Access",
    icon: "Lock", color: T.warn,
    subtitle: "Secure Shell & VTY Configuration",
    overview: "SSH provides encrypted remote CLI access to network devices, replacing insecure Telnet. SSH v2 uses strong encryption (AES) and key-based or password authentication. Configuring SSH requires a hostname, domain name, RSA key pair, and VTY line configuration.",
    keyPoints: [
      "SSH v2 encrypts all management traffic (port 22)",
      "Requires hostname, domain name, and RSA keys (2048-bit min)",
      "VTY lines control remote access sessions (typically 0-15)",
      "transport input ssh restricts to SSH-only on VTY lines",
      "AAA can centralize authentication via RADIUS/TACACS+",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "Router>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "Router#" },
      { cmd: "hostname R1", desc: "Set hostname (required for SSH)", prompt: "Router(config)#" },
      { cmd: "ip domain-name lab.local", desc: "Set domain name for key generation", prompt: "R1(config)#" },
      { cmd: "crypto key generate rsa modulus 2048", desc: "Generate 2048-bit RSA key pair", prompt: "R1(config)#" },
      { cmd: "ip ssh version 2", desc: "Enforce SSH version 2 only", prompt: "R1(config)#" },
      { cmd: "username admin privilege 15 secret Str0ngP@ss!", desc: "Create local admin account", prompt: "R1(config)#" },
      { cmd: "line vty 0 15", desc: "Configure all VTY lines", prompt: "R1(config)#" },
      { cmd: "transport input ssh", desc: "Allow SSH only (block Telnet)", prompt: "R1(config-line)#" },
      { cmd: "login local", desc: "Authenticate against local user database", prompt: "R1(config-line)#" },
      { cmd: "end", desc: "Return to privileged EXEC", prompt: "R1(config-line)#" },
      { cmd: "show ip ssh", desc: "Verify SSH configuration and version", prompt: "R1#" },
    ],
    quiz: [
      { q: "What TCP port does SSH use?", opts: ["21", "22", "23", "443"], a: 1 },
      { q: "What is the minimum recommended RSA key size for SSH?", opts: ["512", "1024", "2048", "4096"], a: 2 },
      { q: "Which command restricts VTY to SSH only?", opts: ["no telnet", "transport input ssh", "ssh-only enable", "access-class SSH"], a: 1 },
    ],
  },
  {
    id: "wap", group: "Wireless", title: "Wireless Access Points",
    icon: "Wireless", color: T.cyan,
    subtitle: "802.11 APs & Radio Configuration",
    overview: "Wireless Access Points bridge wireless clients to the wired network. They operate on 2.4 GHz (802.11b/g/n) and 5 GHz (802.11a/n/ac) or 6 GHz (802.11ax/Wi-Fi 6E) bands. APs can be autonomous (standalone) or lightweight (controller-managed). Channel planning and power control prevent co-channel interference.",
    keyPoints: [
      "2.4 GHz: 3 non-overlapping channels (1, 6, 11)",
      "5 GHz: many more non-overlapping channels, less interference",
      "Autonomous APs: self-contained config; Lightweight APs: WLC-managed",
      "SSIDs map to VLANs for network segmentation",
      "Power & channel auto-tuning via RRM (Radio Resource Management)",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC", prompt: "AP>" },
      { cmd: "configure terminal", desc: "Enter global config", prompt: "AP#" },
      { cmd: "dot11 ssid CORP-WIFI", desc: "Define an SSID", prompt: "AP(config)#" },
      { cmd: "authentication open", desc: "Set open authentication (WPA applied separately)", prompt: "AP(config-ssid)#" },
      { cmd: "guest-mode", desc: "Broadcast SSID in beacons", prompt: "AP(config-ssid)#" },
      { cmd: "vlan 100", desc: "Map SSID to VLAN 100", prompt: "AP(config-ssid)#" },
      { cmd: "exit", desc: "Exit SSID config", prompt: "AP(config-ssid)#" },
      { cmd: "interface Dot11Radio0", desc: "Select the 2.4 GHz radio", prompt: "AP(config)#" },
      { cmd: "ssid CORP-WIFI", desc: "Attach SSID to radio interface", prompt: "AP(config-if)#" },
      { cmd: "channel 6", desc: "Set to channel 6 (non-overlapping)", prompt: "AP(config-if)#" },
      { cmd: "power local 50", desc: "Set transmit power to 50%", prompt: "AP(config-if)#" },
      { cmd: "no shutdown", desc: "Activate the radio", prompt: "AP(config-if)#" },
    ],
    quiz: [
      { q: "Which 2.4 GHz channels are non-overlapping?", opts: ["1, 4, 8", "1, 6, 11", "2, 6, 10", "1, 5, 9"], a: 1 },
      { q: "Lightweight APs are managed by what?", opts: ["NMS only", "Wireless LAN Controller", "DHCP server", "Autonomous firmware"], a: 1 },
      { q: "Wi-Fi 6E adds support for which frequency band?", opts: ["900 MHz", "2.4 GHz", "5 GHz", "6 GHz"], a: 3 },
    ],
  },
  {
    id: "wlc", group: "Wireless", title: "Wireless Controllers",
    icon: "Wireless", color: T.cyan,
    subtitle: "WLC & CAPWAP Architecture",
    overview: "A Wireless LAN Controller (WLC) centralizes management of lightweight access points using CAPWAP (Control And Provisioning of Wireless Access Points). The WLC handles SSID config, security policies, roaming, RRM, and firmware management. APs tunnel client traffic to the WLC for centralized policy enforcement.",
    keyPoints: [
      "CAPWAP uses UDP 5246 (control) and 5247 (data)",
      "Split-MAC: AP handles real-time RF; WLC handles management",
      "WLC pushes config, firmware, and policies to all APs",
      "FlexConnect allows local switching at branch office APs",
      "High availability via WLC redundancy (N+1 or SSO)",
    ],
    labSteps: [
      { cmd: "(WLC GUI) Navigate to WLANs > Create New", desc: "Create a new WLAN profile on the controller", prompt: "WLC>" },
      { cmd: "set wlan-name CORPORATE", desc: "Name the WLAN 'CORPORATE'", prompt: "WLC(wlan)>" },
      { cmd: "set ssid CORPORATE", desc: "Set the SSID string", prompt: "WLC(wlan)>" },
      { cmd: "set interface vlan200", desc: "Map WLAN to VLAN 200 interface", prompt: "WLC(wlan)>" },
      { cmd: "set security wpa2 aes", desc: "Enable WPA2 with AES encryption", prompt: "WLC(wlan)>" },
      { cmd: "set auth-method 802.1x", desc: "Use 802.1X enterprise authentication", prompt: "WLC(wlan)>" },
      { cmd: "set radius-server 10.0.1.50", desc: "Point to RADIUS server for 802.1X", prompt: "WLC(wlan)>" },
      { cmd: "enable wlan", desc: "Activate the WLAN profile", prompt: "WLC(wlan)>" },
      { cmd: "show ap summary", desc: "List all registered lightweight APs", prompt: "WLC>" },
      { cmd: "show client summary", desc: "View connected wireless clients", prompt: "WLC>" },
    ],
    quiz: [
      { q: "What protocol do lightweight APs use to communicate with the WLC?", opts: ["LWAPP", "CAPWAP", "SNMP", "LACP"], a: 1 },
      { q: "CAPWAP data tunnel uses which UDP port?", opts: ["5246", "5247", "443", "8443"], a: 1 },
      { q: "What WLC feature allows local switching at branch APs?", opts: ["Split-MAC", "FlexConnect", "Mesh Mode", "Bridge Mode"], a: 1 },
    ],
  },
  {
    id: "wsec", group: "Wireless", title: "Wireless Security",
    icon: "Lock", color: T.cyan,
    subtitle: "WPA2/WPA3, 802.1X & RADIUS",
    overview: "Wireless security protects data in transit and controls network access. WPA2-Personal uses a pre-shared key (PSK); WPA2-Enterprise uses 802.1X with a RADIUS server for per-user authentication. WPA3 adds SAE (Simultaneous Authentication of Equals) to resist offline dictionary attacks and provides forward secrecy.",
    keyPoints: [
      "WPA2-Personal: PSK with AES-CCMP encryption",
      "WPA2-Enterprise: 802.1X + RADIUS for per-user credentials",
      "WPA3-Personal: SAE replaces PSK 4-way handshake",
      "WPA3-Enterprise: 192-bit security suite for high-security needs",
      "802.1X components: Supplicant, Authenticator, Auth Server (RADIUS)",
    ],
    labSteps: [
      { cmd: "enable", desc: "Enter privileged EXEC on the WLC/AP", prompt: "WLC>" },
      { cmd: "configure wlan SECURE-CORP", desc: "Edit the WLAN security settings", prompt: "WLC(config)>" },
      { cmd: "set security wpa2", desc: "Enable WPA2 security", prompt: "WLC(config-wlan)>" },
      { cmd: "set encryption aes", desc: "Use AES-CCMP encryption", prompt: "WLC(config-wlan)>" },
      { cmd: "set auth-key-mgmt 802.1x", desc: "Enable 802.1X key management", prompt: "WLC(config-wlan)>" },
      { cmd: "exit", desc: "Exit WLAN config", prompt: "WLC(config-wlan)>" },
      { cmd: "configure radius-server AUTH1", desc: "Configure RADIUS server", prompt: "WLC(config)>" },
      { cmd: "set address 10.0.1.50", desc: "Set RADIUS server IP", prompt: "WLC(config-radius)>" },
      { cmd: "set secret RadiusSecret123", desc: "Set shared secret with RADIUS", prompt: "WLC(config-radius)>" },
      { cmd: "set port 1812", desc: "Set RADIUS authentication port", prompt: "WLC(config-radius)>" },
      { cmd: "end", desc: "Return to operational mode", prompt: "WLC(config-radius)>" },
      { cmd: "show security summary", desc: "Verify security configuration", prompt: "WLC>" },
    ],
    quiz: [
      { q: "WPA3-Personal replaces PSK with what?", opts: ["TKIP", "RADIUS", "SAE", "EAP-TLS"], a: 2 },
      { q: "In 802.1X, the RADIUS server is the __.", opts: ["Supplicant", "Authenticator", "Authentication Server", "Key Server"], a: 2 },
      { q: "What encryption does WPA2 use?", opts: ["TKIP", "WEP", "AES-CCMP", "DES"], a: 2 },
    ],
  },
  {
    id: "wtopo", group: "Wireless", title: "Wireless Topology",
    icon: "Wireless", color: T.cyan,
    subtitle: "BSS, ESS, Roaming & Mesh",
    overview: "Wireless topology describes how APs and clients form network structures. A Basic Service Set (BSS) is a single AP and its clients. An Extended Service Set (ESS) links multiple APs under the same SSID for seamless roaming. Mesh topologies create self-healing, multi-hop wireless backhauls without wired infrastructure.",
    keyPoints: [
      "BSS: single AP + associated clients (one cell)",
      "ESS: multiple APs with same SSID for roaming coverage",
      "IBSS (ad-hoc): peer-to-peer without an AP",
      "Mesh: APs interconnect wirelessly for backhaul",
      "802.11r/k/v enable fast and intelligent roaming between APs",
    ],
    labSteps: [
      { cmd: "(Planning) Survey site coverage", desc: "Perform wireless site survey to map coverage areas", prompt: "Planner>" },
      { cmd: "set ap-group FLOOR1", desc: "Create AP group for Floor 1", prompt: "WLC(config)>" },
      { cmd: "add ap AP-1A to group FLOOR1", desc: "Assign AP-1A to Floor 1 group", prompt: "WLC(config-apgroup)>" },
      { cmd: "add ap AP-1B to group FLOOR1", desc: "Assign AP-1B to Floor 1 group", prompt: "WLC(config-apgroup)>" },
      { cmd: "set ssid CAMPUS-WIFI", desc: "Apply unified SSID across all APs in group", prompt: "WLC(config-apgroup)>" },
      { cmd: "set roaming fast-transition enable", desc: "Enable 802.11r fast BSS transition", prompt: "WLC(config-apgroup)>" },
      { cmd: "set rrm channel-auto enable", desc: "Enable automatic channel assignment (RRM)", prompt: "WLC(config-apgroup)>" },
      { cmd: "set rrm power-auto enable", desc: "Enable automatic power control", prompt: "WLC(config-apgroup)>" },
      { cmd: "show ap channel-plan", desc: "Verify auto-assigned channels per AP", prompt: "WLC>" },
      { cmd: "show mobility summary", desc: "View roaming and mobility domain info", prompt: "WLC>" },
    ],
    quiz: [
      { q: "What defines a Basic Service Set (BSS)?", opts: ["Multiple APs", "One AP + its clients", "Mesh network", "Wired backbone"], a: 1 },
      { q: "Which 802.11 amendment enables fast roaming?", opts: ["802.11n", "802.11ac", "802.11r", "802.11ax"], a: 2 },
      { q: "Mesh APs communicate via wireless __.", opts: ["BSS", "Backhaul", "ESS", "IBSS"], a: 1 },
    ],
  },
];

// ─── Integration Lab ───
const INTEGRATION_LAB = {
  id: "capstone", title: "Capstone Integration Lab",
  subtitle: "Enterprise Network — All Concepts Combined",
  overview: "Design and configure a complete enterprise network integrating every concept from the previous labs. This multi-site topology includes a headquarters, branch office, DMZ, data center, and wireless campus — all connected through an MPLS/BGP WAN with full security, IPv6 dual-stack, and centralized management.",
  phases: [
    {
      name: "Phase 1: Layer 2 Foundation",
      concepts: ["VLANs", "STP", "LACP"],
      desc: "Build the switching infrastructure with VLAN segmentation, STP for loop prevention, and EtherChannel for redundant uplinks.",
      steps: [
        { cmd: "vlan 10", desc: "Create Management VLAN", prompt: "HQ-SW1(config)#" },
        { cmd: "vlan 20", desc: "Create Staff VLAN", prompt: "HQ-SW1(config)#" },
        { cmd: "vlan 30", desc: "Create Voice VLAN", prompt: "HQ-SW1(config)#" },
        { cmd: "vlan 100", desc: "Create Wireless VLAN", prompt: "HQ-SW1(config)#" },
        { cmd: "vlan 999", desc: "Create Native/Unused VLAN", prompt: "HQ-SW1(config)#" },
        { cmd: "spanning-tree mode rapid-pvst", desc: "Enable RSTP across all VLANs", prompt: "HQ-SW1(config)#" },
        { cmd: "spanning-tree vlan 1-999 priority 4096", desc: "Set this switch as root bridge", prompt: "HQ-SW1(config)#" },
        { cmd: "interface range Gi0/1-2", desc: "Select uplink interfaces", prompt: "HQ-SW1(config)#" },
        { cmd: "channel-group 1 mode active", desc: "Bundle into LACP port-channel", prompt: "HQ-SW1(config-if-range)#" },
      ],
    },
    {
      name: "Phase 2: IP Routing & WAN",
      concepts: ["OSPF", "BGP", "AS", "MPLS", "GRE"],
      desc: "Configure OSPF for interior routing, BGP for inter-AS peering, MPLS for WAN transport, and GRE tunnels for branch connectivity.",
      steps: [
        { cmd: "router ospf 1", desc: "Start OSPF process on HQ router", prompt: "HQ-R1(config)#" },
        { cmd: "network 10.0.0.0 0.0.255.255 area 0", desc: "Advertise HQ subnets in area 0", prompt: "HQ-R1(config-router)#" },
        { cmd: "router bgp 65001", desc: "Start BGP with enterprise ASN", prompt: "HQ-R1(config)#" },
        { cmd: "neighbor 203.0.113.1 remote-as 65000", desc: "Peer with ISP (AS 65000)", prompt: "HQ-R1(config-router)#" },
        { cmd: "mpls ip", desc: "Enable MPLS on WAN core interfaces", prompt: "HQ-R1(config-if)#" },
        { cmd: "interface Tunnel0", desc: "Create GRE tunnel to branch", prompt: "HQ-R1(config)#" },
        { cmd: "tunnel source 198.51.100.1", desc: "Set GRE source", prompt: "HQ-R1(config-if)#" },
        { cmd: "tunnel destination 198.51.100.2", desc: "Set GRE destination (branch)", prompt: "HQ-R1(config-if)#" },
      ],
    },
    {
      name: "Phase 3: IP Services",
      concepts: ["DHCP", "DNS", "NAT/PAT", "IPv6"],
      desc: "Deploy DHCP pools per VLAN, DNS resolution, PAT for internet access, and IPv6 dual-stack addressing across all segments.",
      steps: [
        { cmd: "ip dhcp pool STAFF_POOL", desc: "Create DHCP pool for Staff VLAN", prompt: "HQ-R1(config)#" },
        { cmd: "network 10.0.20.0 255.255.255.0", desc: "Define pool subnet", prompt: "HQ-R1(dhcp-config)#" },
        { cmd: "default-router 10.0.20.1", desc: "Set default gateway", prompt: "HQ-R1(dhcp-config)#" },
        { cmd: "dns-server 10.0.10.53", desc: "Point to internal DNS", prompt: "HQ-R1(dhcp-config)#" },
        { cmd: "ip nat inside source list 1 interface Gi0/1 overload", desc: "Enable PAT for internet access", prompt: "HQ-R1(config)#" },
        { cmd: "ipv6 unicast-routing", desc: "Enable IPv6 routing", prompt: "HQ-R1(config)#" },
        { cmd: "interface Gi0/0.20", desc: "Enter Staff VLAN sub-interface", prompt: "HQ-R1(config)#" },
        { cmd: "ipv6 address 2001:db8:20::1/64", desc: "Assign IPv6 to Staff VLAN", prompt: "HQ-R1(config-subif)#" },
      ],
    },
    {
      name: "Phase 4: Security",
      concepts: ["ACLs", "Firewalls", "SSH"],
      desc: "Secure the network with ACLs, zone-based firewall policies between inside/outside/DMZ, and SSH-only remote management.",
      steps: [
        { cmd: "ip access-list extended DENY-INTERNET-TO-LAN", desc: "Create ACL blocking inbound attacks", prompt: "HQ-FW(config)#" },
        { cmd: "deny ip any 10.0.0.0 0.0.255.255", desc: "Block direct access to private subnets", prompt: "HQ-FW(config-ext-nacl)#" },
        { cmd: "permit tcp any host 10.0.50.80 eq 443", desc: "Allow HTTPS to DMZ web server", prompt: "HQ-FW(config-ext-nacl)#" },
        { cmd: "zone security INSIDE", desc: "Define inside security zone", prompt: "HQ-FW(config)#" },
        { cmd: "zone security OUTSIDE", desc: "Define outside security zone", prompt: "HQ-FW(config)#" },
        { cmd: "zone security DMZ", desc: "Define DMZ zone for public servers", prompt: "HQ-FW(config)#" },
        { cmd: "crypto key generate rsa modulus 2048", desc: "Generate SSH keys for secure management", prompt: "HQ-FW(config)#" },
        { cmd: "line vty 0 15", desc: "Configure remote access lines", prompt: "HQ-FW(config)#" },
        { cmd: "transport input ssh", desc: "Enforce SSH-only access", prompt: "HQ-FW(config-line)#" },
      ],
    },
    {
      name: "Phase 5: Wireless & Integration",
      concepts: ["Wireless APs", "WLC", "Wireless Security", "Wireless Topology"],
      desc: "Deploy wireless infrastructure with WLC-managed APs, WPA2-Enterprise security, VLAN mapping, and roaming across the campus.",
      steps: [
        { cmd: "set wlan CORP-WIRELESS", desc: "Create corporate WLAN on WLC", prompt: "HQ-WLC(config)>" },
        { cmd: "set security wpa2 aes", desc: "Enable WPA2-AES encryption", prompt: "HQ-WLC(config-wlan)>" },
        { cmd: "set auth-key-mgmt 802.1x", desc: "Use 802.1X enterprise auth", prompt: "HQ-WLC(config-wlan)>" },
        { cmd: "set interface vlan100", desc: "Map wireless to VLAN 100", prompt: "HQ-WLC(config-wlan)>" },
        { cmd: "set radius-server 10.0.10.50", desc: "Point to RADIUS for authentication", prompt: "HQ-WLC(config-wlan)>" },
        { cmd: "set roaming fast-transition enable", desc: "Enable 802.11r for fast roaming", prompt: "HQ-WLC(config-wlan)>" },
        { cmd: "set rrm channel-auto enable", desc: "Auto-assign channels via RRM", prompt: "HQ-WLC(config)>" },
        { cmd: "enable wlan", desc: "Activate the WLAN — network is live!", prompt: "HQ-WLC(config-wlan)>" },
      ],
    },
  ],
};

// ═══════════════════════════════════════════════════════════
// ─── COMPONENTS ───
// ═══════════════════════════════════════════════════════════

const Badge = ({ children, color = T.accent }) => (
  <span style={{
    display: "inline-block", padding: "2px 8px", borderRadius: 4,
    background: color + "18", color, fontSize: 11, fontFamily: font,
    fontWeight: 600, letterSpacing: ".5px", textTransform: "uppercase",
  }}>{children}</span>
);

const Btn = ({ children, onClick, active, color = T.accent, small, disabled, style: sx }) => (
  <button
    onClick={onClick} disabled={disabled}
    style={{
      padding: small ? "6px 12px" : "10px 20px",
      background: active ? color + "22" : "transparent",
      border: `1px solid ${active ? color : T.border}`,
      borderRadius: 6, color: active ? color : T.text,
      fontFamily: font, fontSize: small ? 12 : 13,
      fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.4 : 1,
      transition: "all .15s ease", ...sx,
    }}
    onMouseEnter={e => { if (!disabled) { e.target.style.borderColor = color; e.target.style.color = color; e.target.style.background = color + "12"; } }}
    onMouseLeave={e => { if (!active && !disabled) { e.target.style.borderColor = T.border; e.target.style.color = T.text; e.target.style.background = "transparent"; } }}
  >{children}</button>
);

// ─── CLI Simulator ───
const CLISimulator = ({ steps, deviceName = "Device" }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const termRef = useRef(null);

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
  }, [history]);

  const step = steps[currentStep];
  const done = currentStep >= steps.length;

  const handleSubmit = () => {
    if (done || !input.trim()) return;
    const trimmed = input.trim();
    const correct = trimmed.toLowerCase() === step.cmd.toLowerCase();
    const entry = { prompt: step.prompt, input: trimmed, correct, desc: correct ? step.desc : null };
    setHistory(h => [...h, entry]);
    if (correct) {
      setCurrentStep(s => s + 1);
      setShowHint(false);
    } else {
      setShowHint(true);
    }
    setInput("");
  };

  const handleAutoFill = () => {
    if (!done) {
      setInput(step.cmd);
    }
  };

  return (
    <div style={{ background: "#030810", borderRadius: 8, border: `1px solid ${T.border}`, overflow: "hidden" }}>
      {/* Terminal Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 14px", background: T.surface, borderBottom: `1px solid ${T.border}`,
      }}>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: done ? T.accent : T.err }} />
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: T.warn }} />
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: T.accent }} />
          <span style={{ fontFamily: font, fontSize: 12, color: T.textDim, marginLeft: 8 }}>
            {deviceName} — CLI Simulator
          </span>
        </div>
        <span style={{ fontFamily: font, fontSize: 11, color: T.accent }}>
          {done ? "✓ COMPLETE" : `Step ${currentStep + 1}/${steps.length}`}
        </span>
      </div>

      {/* Terminal Body */}
      <div ref={termRef} style={{
        padding: 14, maxHeight: 320, overflowY: "auto", fontFamily: font, fontSize: 13, lineHeight: 1.7,
      }}>
        {history.map((h, i) => (
          <div key={i}>
            <span style={{ color: T.accent }}>{h.prompt} </span>
            <span style={{ color: h.correct ? T.textBright : T.err }}>{h.input}</span>
            {h.correct && h.desc && (
              <div style={{ color: T.textDim, fontSize: 11, marginLeft: 20, fontStyle: "italic" }}>
                ✓ {h.desc}
              </div>
            )}
            {!h.correct && (
              <div style={{ color: T.err, fontSize: 11, marginLeft: 20 }}>
                ✗ Invalid command. Try again.
              </div>
            )}
          </div>
        ))}

        {/* Current prompt */}
        {!done && (
          <div style={{ display: "flex", alignItems: "center", marginTop: 4 }}>
            <span style={{ color: T.accent }}>{step.prompt} </span>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: T.textBright, fontFamily: font, fontSize: 13, caretColor: T.accent,
              }}
              autoFocus
              spellCheck={false}
            />
            <span style={{ color: T.accent, animation: "blink 1s step-end infinite" }}>█</span>
          </div>
        )}

        {done && (
          <div style={{ color: T.accent, marginTop: 12, fontWeight: 600 }}>
            ═══ Lab configuration complete! All {steps.length} commands executed successfully. ═══
          </div>
        )}
      </div>

      {/* Controls */}
      {!done && (
        <div style={{
          padding: "8px 14px", borderTop: `1px solid ${T.border}`,
          display: "flex", alignItems: "center", gap: 10, background: T.surface,
        }}>
          <span style={{ fontFamily: fontSans, fontSize: 12, color: T.textDim }}>
            Task: <span style={{ color: T.textBright }}>{step.desc}</span>
          </span>
          <div style={{ flex: 1 }} />
          {showHint && (
            <span style={{ fontFamily: font, fontSize: 11, color: T.warn }}>
              Hint: {step.cmd.slice(0, Math.ceil(step.cmd.length * 0.6))}...
            </span>
          )}
          <Btn small onClick={handleAutoFill} color={T.textDim}>Auto-fill</Btn>
        </div>
      )}

      {/* Progress bar */}
      <div style={{ height: 3, background: T.border }}>
        <div style={{
          height: "100%", background: T.accent,
          width: `${(currentStep / steps.length) * 100}%`,
          transition: "width .3s ease",
        }} />
      </div>
    </div>
  );
};

// ─── Quiz Component ───
const Quiz = ({ questions }) => {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleAnswer = (qi, oi) => {
    if (submitted) return;
    setAnswers(a => ({ ...a, [qi]: oi }));
  };

  const score = submitted ? questions.reduce((s, q, i) => s + (answers[i] === q.a ? 1 : 0), 0) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {questions.map((q, qi) => (
        <div key={qi} style={{
          padding: 16, borderRadius: 8, background: T.surfaceAlt,
          border: `1px solid ${submitted ? (answers[qi] === q.a ? T.accent + "44" : answers[qi] !== undefined ? T.err + "44" : T.border) : T.border}`,
        }}>
          <div style={{ fontFamily: fontSans, fontSize: 14, color: T.textBright, marginBottom: 12, fontWeight: 500 }}>
            {qi + 1}. {q.q}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {q.opts.map((opt, oi) => {
              const selected = answers[qi] === oi;
              const isCorrect = q.a === oi;
              let bg = "transparent";
              let border = T.border;
              let color = T.text;
              if (submitted && isCorrect) { bg = T.accentDim; border = T.accent; color = T.accent; }
              else if (submitted && selected && !isCorrect) { bg = T.errDim; border = T.err; color = T.err; }
              else if (selected) { bg = T.blueDim; border = T.blue; color = T.blue; }
              return (
                <div
                  key={oi}
                  onClick={() => handleAnswer(qi, oi)}
                  style={{
                    padding: "8px 14px", borderRadius: 6, cursor: submitted ? "default" : "pointer",
                    background: bg, border: `1px solid ${border}`, fontFamily: fontSans,
                    fontSize: 13, color, transition: "all .15s ease", display: "flex",
                    alignItems: "center", gap: 8,
                  }}
                >
                  <span style={{
                    width: 20, height: 20, borderRadius: "50%", display: "flex",
                    alignItems: "center", justifyContent: "center", fontSize: 11,
                    border: `1px solid ${border}`, background: selected ? bg : "transparent",
                    color, fontWeight: 600, fontFamily: font, flexShrink: 0,
                  }}>
                    {String.fromCharCode(65 + oi)}
                  </span>
                  {opt}
                  {submitted && isCorrect && <Icons.Check size={14} />}
                  {submitted && selected && !isCorrect && <Icons.X size={14} />}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {!submitted ? (
          <Btn onClick={() => setSubmitted(true)} disabled={Object.keys(answers).length < questions.length}>
            Submit Answers
          </Btn>
        ) : (
          <>
            <Badge color={score === questions.length ? T.accent : score >= questions.length / 2 ? T.warn : T.err}>
              Score: {score}/{questions.length}
            </Badge>
            <Btn small onClick={() => { setAnswers({}); setSubmitted(false); }} color={T.textDim}>Retry</Btn>
          </>
        )}
      </div>
    </div>
  );
};

// ─── Topology Diagram (SVG) ───
const TopologyDiagram = ({ topicId }) => {
  const diagrams = {
    vlans: (
      <svg viewBox="0 0 520 280" style={{ width: "100%", maxWidth: 520 }}>
        <defs>
          <linearGradient id="vg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={T.blue} stopOpacity=".15" /><stop offset="100%" stopColor={T.blue} stopOpacity=".02" /></linearGradient>
          <linearGradient id="vg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity=".15" /><stop offset="100%" stopColor={T.accent} stopOpacity=".02" /></linearGradient>
        </defs>
        {/* VLAN 10 Zone */}
        <rect x="10" y="10" width="240" height="260" rx="8" fill="url(#vg1)" stroke={T.blue} strokeWidth=".5" strokeDasharray="4 2" />
        <text x="130" y="32" fill={T.blue} fontSize="11" fontFamily={font} textAnchor="middle" fontWeight="600">VLAN 10 — SALES</text>
        {/* VLAN 20 Zone */}
        <rect x="270" y="10" width="240" height="260" rx="8" fill="url(#vg2)" stroke={T.accent} strokeWidth=".5" strokeDasharray="4 2" />
        <text x="390" y="32" fill={T.accent} fontSize="11" fontFamily={font} textAnchor="middle" fontWeight="600">VLAN 20 — ENGINEERING</text>
        {/* Switch */}
        <rect x="200" y="120" width="120" height="40" rx="6" fill={T.surface} stroke={T.borderHi} strokeWidth="1" />
        <text x="260" y="144" fill={T.textBright} fontSize="12" fontFamily={font} textAnchor="middle" fontWeight="600">SW1</text>
        <text x="260" y="175" fill={T.textDim} fontSize="9" fontFamily={font} textAnchor="middle">Trunk (802.1Q)</text>
        {/* PCs */}
        {[[70, 100, "PC-A", T.blue], [130, 200, "PC-B", T.blue], [370, 100, "PC-C", T.accent], [430, 200, "PC-D", T.accent]].map(([x, y, label, c], i) => (
          <g key={i}>
            <rect x={x - 25} y={y - 15} width="50" height="30" rx="4" fill={T.surface} stroke={c} strokeWidth=".8" />
            <text x={x} y={y + 4} fill={c} fontSize="10" fontFamily={font} textAnchor="middle">{label}</text>
            <line x1={x} y1={y + 15} x2={i < 2 ? 200 : 320} y2="140" stroke={c} strokeWidth=".5" opacity=".5" />
          </g>
        ))}
      </svg>
    ),
    ospf: (
      <svg viewBox="0 0 520 300" style={{ width: "100%", maxWidth: 520 }}>
        <defs>
          <linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity=".08" /><stop offset="100%" stopColor="transparent" /></linearGradient>
        </defs>
        {/* Area 0 */}
        <rect x="130" y="30" width="260" height="100" rx="8" fill="url(#og)" stroke={T.accent} strokeWidth=".5" strokeDasharray="4 2" />
        <text x="260" y="50" fill={T.accent} fontSize="11" fontFamily={font} textAnchor="middle" fontWeight="600">Area 0 (Backbone)</text>
        {/* Area 1 */}
        <rect x="20" y="170" width="200" height="110" rx="8" fill={T.blueDim} stroke={T.blue} strokeWidth=".5" strokeDasharray="4 2" />
        <text x="120" y="190" fill={T.blue} fontSize="11" fontFamily={font} textAnchor="middle" fontWeight="600">Area 1</text>
        {/* Area 2 */}
        <rect x="300" y="170" width="200" height="110" rx="8" fill={T.purpleDim} stroke={T.purple} strokeWidth=".5" strokeDasharray="4 2" />
        <text x="400" y="190" fill={T.purple} fontSize="11" fontFamily={font} textAnchor="middle" fontWeight="600">Area 2</text>
        {/* Routers */}
        {[[200, 90, "R1\nABR", T.accent], [340, 90, "R2\nABR", T.accent], [120, 240, "R3", T.blue], [400, 240, "R4", T.purple]].map(([x, y, label, c], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="22" fill={T.surface} stroke={c} strokeWidth="1" />
            {label.split("\n").map((l, li) => (
              <text key={li} x={x} y={y + (li * 12) - (label.includes("\n") ? 3 : 3)} fill={c} fontSize="10" fontFamily={font} textAnchor="middle" fontWeight="600">{l}</text>
            ))}
          </g>
        ))}
        {/* Links */}
        <line x1="200" y1="90" x2="340" y2="90" stroke={T.accent} strokeWidth="1" opacity=".6" />
        <line x1="200" y1="112" x2="120" y2="218" stroke={T.blue} strokeWidth="1" opacity=".6" />
        <line x1="340" y1="112" x2="400" y2="218" stroke={T.purple} strokeWidth="1" opacity=".6" />
      </svg>
    ),
    bgp: (
      <svg viewBox="0 0 520 280" style={{ width: "100%", maxWidth: 520 }}>
        {[[110, 140, "AS 65001", T.blue], [260, 140, "ISP\nAS 65000", T.textDim], [410, 140, "AS 65002", T.accent]].map(([x, y, label, c], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx="85" ry="65" fill={c + "0a"} stroke={c} strokeWidth="1" strokeDasharray={i === 1 ? "4 2" : "0"} />
            {label.split("\n").map((l, li) => (
              <text key={li} x={x} y={y + li * 16 - (label.includes("\n") ? 5 : 0)} fill={c} fontSize="13" fontFamily={font} textAnchor="middle" fontWeight="600">{l}</text>
            ))}
          </g>
        ))}
        <line x1="195" y1="140" x2="175" y2="140" stroke={T.warn} strokeWidth="2" />
        <text x="175" y="128" fill={T.warn} fontSize="9" fontFamily={font} textAnchor="middle">eBGP</text>
        <line x1="345" y1="140" x2="325" y2="140" stroke={T.warn} strokeWidth="2" />
        <text x="345" y="128" fill={T.warn} fontSize="9" fontFamily={font} textAnchor="middle">eBGP</text>
      </svg>
    ),
  };

  // Default generic topology
  const defaultDiagram = (
    <svg viewBox="0 0 520 240" style={{ width: "100%", maxWidth: 520 }}>
      <rect x="200" y="20" width="120" height="36" rx="6" fill={T.surface} stroke={T.borderHi} strokeWidth="1" />
      <text x="260" y="43" fill={T.textBright} fontSize="12" fontFamily={font} textAnchor="middle">Core Router</text>
      {[[80, 140, "SW1"], [260, 140, "SW2"], [440, 140, "SW3"]].map(([x, y, l], i) => (
        <g key={i}>
          <rect x={x - 40} y={y - 18} width="80" height="36" rx="6" fill={T.surface} stroke={T.blue} strokeWidth=".8" />
          <text x={x} y={y + 4} fill={T.blue} fontSize="11" fontFamily={font} textAnchor="middle">{l}</text>
          <line x1={x} y1={y - 18} x2="260" y2="56" stroke={T.textDim} strokeWidth=".5" opacity=".4" />
        </g>
      ))}
      {[[40, 210], [120, 210], [220, 210], [300, 210], [400, 210], [480, 210]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 18} y={y - 12} width="36" height="24" rx="3" fill={T.surface} stroke={T.textDim} strokeWidth=".5" />
          <text x={x} y={y + 3} fill={T.textDim} fontSize="8" fontFamily={font} textAnchor="middle">Host</text>
        </g>
      ))}
    </svg>
  );

  return (
    <div style={{ background: T.bg, borderRadius: 8, border: `1px solid ${T.border}`, padding: 16, textAlign: "center" }}>
      {diagrams[topicId] || defaultDiagram}
    </div>
  );
};

// ─── Integration Lab Topology ───
const IntegrationTopology = () => (
  <div style={{ background: T.bg, borderRadius: 8, border: `1px solid ${T.border}`, padding: 16, textAlign: "center", overflow: "auto" }}>
    <svg viewBox="0 0 700 420" style={{ width: "100%", maxWidth: 700 }}>
      <defs>
        <linearGradient id="ig1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity=".06" /><stop offset="100%" stopColor="transparent" /></linearGradient>
        <linearGradient id="ig2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.blue} stopOpacity=".06" /><stop offset="100%" stopColor="transparent" /></linearGradient>
        <linearGradient id="ig3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.err} stopOpacity=".06" /><stop offset="100%" stopColor="transparent" /></linearGradient>
        <linearGradient id="ig4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.cyan} stopOpacity=".06" /><stop offset="100%" stopColor="transparent" /></linearGradient>
      </defs>
      {/* ISP / Internet Cloud */}
      <ellipse cx="350" cy="35" rx="100" ry="28" fill={T.surface} stroke={T.textDim} strokeWidth="1" strokeDasharray="3 2" />
      <text x="350" y="38" fill={T.textDim} fontSize="11" fontFamily={font} textAnchor="middle">Internet / MPLS WAN</text>

      {/* HQ Zone */}
      <rect x="20" y="90" width="300" height="310" rx="8" fill="url(#ig1)" stroke={T.accent} strokeWidth=".5" strokeDasharray="4 2" />
      <text x="170" y="108" fill={T.accent} fontSize="10" fontFamily={font} textAnchor="middle" fontWeight="700">HEADQUARTERS (AS 65001)</text>

      {/* Branch Zone */}
      <rect x="380" y="90" width="300" height="155" rx="8" fill="url(#ig2)" stroke={T.blue} strokeWidth=".5" strokeDasharray="4 2" />
      <text x="530" y="108" fill={T.blue} fontSize="10" fontFamily={font} textAnchor="middle" fontWeight="700">BRANCH OFFICE</text>

      {/* DMZ Zone */}
      <rect x="380" y="260" width="140" height="140" rx="8" fill="url(#ig3)" stroke={T.err} strokeWidth=".5" strokeDasharray="4 2" />
      <text x="450" y="278" fill={T.err} fontSize="10" fontFamily={font} textAnchor="middle" fontWeight="700">DMZ</text>

      {/* Wireless Zone */}
      <rect x="540" y="260" width="140" height="140" rx="8" fill="url(#ig4)" stroke={T.cyan} strokeWidth=".5" strokeDasharray="4 2" />
      <text x="610" y="278" fill={T.cyan} fontSize="10" fontFamily={font} textAnchor="middle" fontWeight="700">WIRELESS</text>

      {/* HQ Devices */}
      {/* HQ-R1 */}
      <circle cx="170" cy="145" r="18" fill={T.surface} stroke={T.accent} strokeWidth="1" />
      <text x="170" y="149" fill={T.accent} fontSize="9" fontFamily={font} textAnchor="middle" fontWeight="600">HQ-R1</text>
      {/* HQ-FW */}
      <rect x="135" y="190" width="70" height="28" rx="4" fill={T.surface} stroke={T.warn} strokeWidth="1" />
      <text x="170" y="208" fill={T.warn} fontSize="9" fontFamily={font} textAnchor="middle" fontWeight="600">HQ-FW</text>
      {/* HQ-SW1 */}
      <rect x="55" y="250" width="70" height="28" rx="4" fill={T.surface} stroke={T.blue} strokeWidth=".8" />
      <text x="90" y="268" fill={T.blue} fontSize="9" fontFamily={font} textAnchor="middle">HQ-SW1</text>
      {/* HQ-SW2 */}
      <rect x="195" y="250" width="70" height="28" rx="4" fill={T.surface} stroke={T.blue} strokeWidth=".8" />
      <text x="230" y="268" fill={T.blue} fontSize="9" fontFamily={font} textAnchor="middle">HQ-SW2</text>
      {/* LACP double line */}
      <line x1="125" y1="264" x2="195" y2="264" stroke={T.blue} strokeWidth="2" />
      <line x1="125" y1="268" x2="195" y2="268" stroke={T.blue} strokeWidth="2" />
      <text x="160" y="290" fill={T.textDim} fontSize="8" fontFamily={font} textAnchor="middle">LACP</text>
      {/* HQ PCs */}
      {[[60, 330, "VLAN 10"], [120, 330, "VLAN 20"], [200, 330, "VLAN 30"], [260, 330, "IPv6"]].map(([x, y, l], i) => (
        <g key={i}>
          <rect x={x - 22} y={y} width="44" height="22" rx="3" fill={T.surface} stroke={T.textDim} strokeWidth=".5" />
          <text x={x} y={y + 14} fill={T.textDim} fontSize="7" fontFamily={font} textAnchor="middle">{l}</text>
          <line x1={x} y1={y} x2={i < 2 ? 90 : 230} y2="278" stroke={T.textDim} strokeWidth=".3" opacity=".5" />
        </g>
      ))}
      {/* Links */}
      <line x1="170" y1="63" x2="170" y2="127" stroke={T.accent} strokeWidth="1" opacity=".6" />
      <line x1="170" y1="163" x2="170" y2="190" stroke={T.accent} strokeWidth="1" opacity=".6" />
      <line x1="155" y1="218" x2="90" y2="250" stroke={T.warn} strokeWidth=".5" opacity=".5" />
      <line x1="185" y1="218" x2="230" y2="250" stroke={T.warn} strokeWidth=".5" opacity=".5" />

      {/* Branch devices */}
      <circle cx="530" cy="145" r="18" fill={T.surface} stroke={T.blue} strokeWidth="1" />
      <text x="530" y="149" fill={T.blue} fontSize="9" fontFamily={font} textAnchor="middle" fontWeight="600">BR-R1</text>
      <rect x="495" y="190" width="70" height="28" rx="4" fill={T.surface} stroke={T.blue} strokeWidth=".8" />
      <text x="530" y="208" fill={T.blue} fontSize="9" fontFamily={font} textAnchor="middle">BR-SW1</text>
      <line x1="530" y1="63" x2="530" y2="127" stroke={T.blue} strokeWidth="1" opacity=".6" />
      <line x1="530" y1="163" x2="530" y2="190" stroke={T.blue} strokeWidth=".5" opacity=".5" />

      {/* GRE Tunnel */}
      <path d="M 250 35 C 250 35, 350 80, 350 35" fill="none" stroke={T.orange} strokeWidth="1" strokeDasharray="4 2" />
      <text x="350" y="80" fill={T.orange} fontSize="8" fontFamily={font} textAnchor="middle">GRE/IPSec Tunnel</text>

      {/* DMZ Servers */}
      {[[430, 310, "Web"], [470, 340, "Mail"]].map(([x, y, l], i) => (
        <g key={i}>
          <rect x={x - 20} y={y} width="40" height="24" rx="3" fill={T.surface} stroke={T.err} strokeWidth=".5" />
          <text x={x} y={y + 15} fill={T.err} fontSize="8" fontFamily={font} textAnchor="middle">{l}</text>
        </g>
      ))}

      {/* Wireless */}
      <circle cx="590" cy="310" r="16" fill={T.surface} stroke={T.cyan} strokeWidth=".8" />
      <text x="590" y="313" fill={T.cyan} fontSize="8" fontFamily={font} textAnchor="middle">WLC</text>
      {[[570, 350, "AP1"], [620, 350, "AP2"]].map(([x, y, l], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 10} r="12" fill={T.surface} stroke={T.cyan} strokeWidth=".5" />
          <text x={x} y={y + 13} fill={T.cyan} fontSize="7" fontFamily={font} textAnchor="middle">{l}</text>
          <line x1={x} y1={y} x2="590" y2="326" stroke={T.cyan} strokeWidth=".3" opacity=".5" />
        </g>
      ))}
      {/* CAPWAP label */}
      <text x="610" y="340" fill={T.cyanDim} fontSize="7" fontFamily={font}>CAPWAP</text>
    </svg>
  </div>
);

// ═══════════════════════════════════════════════════════════
// ─── TOPIC VIEW ───
// ═══════════════════════════════════════════════════════════

const TopicView = ({ topic }) => {
  const [tab, setTab] = useState("overview");
  const IconComp = Icons[topic.icon] || Icons.Router;

  return (
    <div style={{ animation: "slideIn .3s ease" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <IconComp size={28} color={topic.color} />
          <div>
            <Badge color={topic.color}>{topic.group}</Badge>
            <h2 style={{ fontFamily: fontSans, fontSize: 22, color: T.textBright, fontWeight: 700, margin: "4px 0 0" }}>{topic.title}</h2>
          </div>
        </div>
        <p style={{ fontFamily: fontSans, fontSize: 13, color: T.textDim, lineHeight: 1.5 }}>{topic.subtitle}</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: `1px solid ${T.border}`, paddingBottom: 1 }}>
        {[["overview", "Overview"], ["lab", "CLI Lab"], ["quiz", "Knowledge Check"]].map(([id, label]) => (
          <button
            key={id} onClick={() => setTab(id)}
            style={{
              padding: "8px 16px", background: tab === id ? T.surfaceAlt : "transparent",
              border: "none", borderBottom: tab === id ? `2px solid ${topic.color}` : "2px solid transparent",
              color: tab === id ? topic.color : T.textDim,
              fontFamily: fontSans, fontSize: 13, cursor: "pointer", fontWeight: tab === id ? 600 : 400,
              transition: "all .15s",
            }}
          >{label}</button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <p style={{ fontFamily: fontSans, fontSize: 14, color: T.text, lineHeight: 1.75 }}>{topic.overview}</p>
          <TopologyDiagram topicId={topic.id} />
          <div>
            <h4 style={{ fontFamily: fontSans, fontSize: 14, color: T.textBright, marginBottom: 10, fontWeight: 600 }}>Key Concepts</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {topic.keyPoints.map((p, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <span style={{ color: topic.color, fontFamily: font, fontSize: 12, marginTop: 2, flexShrink: 0 }}>▸</span>
                  <span style={{ fontFamily: fontSans, fontSize: 13, color: T.text, lineHeight: 1.5 }}>{p}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "lab" && (
        <div>
          <p style={{ fontFamily: fontSans, fontSize: 13, color: T.textDim, marginBottom: 16 }}>
            Type each command exactly as shown. Use <strong style={{ color: T.textBright }}>Auto-fill</strong> if you need help.
            Hints appear after incorrect attempts.
          </p>
          <CLISimulator steps={topic.labSteps} deviceName={topic.title} />
        </div>
      )}

      {tab === "quiz" && (
        <div>
          <p style={{ fontFamily: fontSans, fontSize: 13, color: T.textDim, marginBottom: 16 }}>
            Test your understanding. Select the best answer for each question.
          </p>
          <Quiz questions={topic.quiz} />
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════
// ─── INTEGRATION LAB VIEW ───
// ═══════════════════════════════════════════════════════════

const IntegrationView = () => {
  const [activePhase, setActivePhase] = useState(0);
  const lab = INTEGRATION_LAB;
  const phase = lab.phases[activePhase];

  return (
    <div style={{ animation: "slideIn .3s ease" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <Icons.Globe size={28} color={T.accent} />
          <div>
            <Badge color={T.accent}>CAPSTONE</Badge>
            <h2 style={{ fontFamily: fontSans, fontSize: 22, color: T.textBright, fontWeight: 700, margin: "4px 0 0" }}>
              {lab.title}
            </h2>
          </div>
        </div>
        <p style={{ fontFamily: fontSans, fontSize: 13, color: T.textDim, lineHeight: 1.5 }}>{lab.subtitle}</p>
      </div>

      <p style={{ fontFamily: fontSans, fontSize: 14, color: T.text, lineHeight: 1.75, marginBottom: 20 }}>{lab.overview}</p>

      <IntegrationTopology />

      {/* Phase selector */}
      <div style={{ display: "flex", gap: 4, margin: "20px 0 16px", flexWrap: "wrap" }}>
        {lab.phases.map((p, i) => (
          <Btn key={i} small active={i === activePhase} color={T.accent} onClick={() => setActivePhase(i)}>
            {p.name}
          </Btn>
        ))}
      </div>

      {/* Phase detail */}
      <div style={{ background: T.surfaceAlt, borderRadius: 8, border: `1px solid ${T.border}`, padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
          {phase.concepts.map(c => <Badge key={c} color={T.accent}>{c}</Badge>)}
        </div>
        <p style={{ fontFamily: fontSans, fontSize: 13, color: T.text, lineHeight: 1.6 }}>{phase.desc}</p>
      </div>

      <CLISimulator steps={phase.steps} deviceName="Enterprise" />
    </div>
  );
};

// ═══════════════════════════════════════════════════════════
// ─── PROGRESS TRACKER (stored in React state) ───
// ═══════════════════════════════════════════════════════════

const useProgress = () => {
  const [completed, setCompleted] = useState(new Set());
  const toggle = (id) => setCompleted(s => {
    const n = new Set(s);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });
  return { completed, toggle };
};

// ═══════════════════════════════════════════════════════════
// ─── MAIN APP ───
// ═══════════════════════════════════════════════════════════

const groups = ["Layer 2", "Layer 3 Routing", "IP Services", "WAN & Tunneling", "Security", "Wireless"];

export default function App() {
  const [activeTopic, setActiveTopic] = useState(null);
  const [showCapstone, setShowCapstone] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { completed, toggle } = useProgress();

  const totalTopics = TOPICS.length + 1;
  const progress = Math.round((completed.size / totalTopics) * 100);

  const currentTopic = TOPICS.find(t => t.id === activeTopic);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg, fontFamily: fontSans, color: T.text }}>
      <StyleTag />

      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 280 : 0, minWidth: sidebarOpen ? 280 : 0,
        background: T.surface, borderRight: `1px solid ${T.border}`,
        transition: "all .2s ease", overflow: "hidden", display: "flex", flexDirection: "column",
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 12px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 6, background: T.accentDim,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.Router size={20} color={T.accent} />
            </div>
            <div>
              <div style={{ fontFamily: font, fontSize: 15, color: T.textBright, fontWeight: 700, letterSpacing: "-.5px" }}>
                NetLab<span style={{ color: T.accent }}>Pro</span>
              </div>
              <div style={{ fontSize: 10, color: T.textDim, fontFamily: font }}>Interactive Network Labs</div>
            </div>
          </div>
          {/* Progress */}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: T.textDim, marginBottom: 4, fontFamily: font }}>
              <span>Progress</span>
              <span style={{ color: T.accent }}>{progress}%</span>
            </div>
            <div style={{ height: 4, background: T.border, borderRadius: 2 }}>
              <div style={{ height: "100%", background: T.accent, borderRadius: 2, width: `${progress}%`, transition: "width .3s" }} />
            </div>
            <div style={{ fontSize: 10, color: T.textDim, marginTop: 4, fontFamily: font }}>
              {completed.size}/{totalTopics} topics completed
            </div>
          </div>
        </div>

        {/* Nav */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {groups.map(group => (
            <div key={group} style={{ marginBottom: 4 }}>
              <div style={{ padding: "8px 16px 4px", fontSize: 10, color: T.textDim, fontFamily: font, fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px" }}>
                {group}
              </div>
              {TOPICS.filter(t => t.group === group).map(t => {
                const IconC = Icons[t.icon] || Icons.Router;
                const active = activeTopic === t.id && !showCapstone;
                const done = completed.has(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => { setActiveTopic(t.id); setShowCapstone(false); }}
                    style={{
                      display: "flex", alignItems: "center", gap: 10,
                      width: "100%", padding: "8px 16px", border: "none",
                      background: active ? t.color + "12" : "transparent",
                      borderLeft: active ? `2px solid ${t.color}` : "2px solid transparent",
                      cursor: "pointer", textAlign: "left", transition: "all .1s",
                    }}
                  >
                    <IconC size={16} color={active ? t.color : T.textDim} />
                    <span style={{ flex: 1, fontFamily: fontSans, fontSize: 13, color: active ? t.color : T.text, fontWeight: active ? 600 : 400 }}>
                      {t.title}
                    </span>
                    {done && (
                      <span onClick={e => { e.stopPropagation(); toggle(t.id); }} style={{ cursor: "pointer" }}>
                        <Icons.Check size={14} color={T.accent} />
                      </span>
                    )}
                    {!done && (
                      <span
                        onClick={e => { e.stopPropagation(); toggle(t.id); }}
                        style={{ width: 14, height: 14, borderRadius: "50%", border: `1px solid ${T.border}`, cursor: "pointer" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Capstone */}
          <div style={{ padding: "8px 16px 4px", fontSize: 10, color: T.textDim, fontFamily: font, fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px" }}>
            Integration
          </div>
          <button
            onClick={() => { setShowCapstone(true); setActiveTopic(null); }}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              width: "100%", padding: "8px 16px", border: "none",
              background: showCapstone ? T.accent + "12" : "transparent",
              borderLeft: showCapstone ? `2px solid ${T.accent}` : "2px solid transparent",
              cursor: "pointer", textAlign: "left",
            }}
          >
            <Icons.Globe size={16} color={showCapstone ? T.accent : T.textDim} />
            <span style={{ flex: 1, fontFamily: fontSans, fontSize: 13, color: showCapstone ? T.accent : T.text, fontWeight: showCapstone ? 600 : 400 }}>
              Capstone Lab
            </span>
            {completed.has("capstone") ? (
              <span onClick={e => { e.stopPropagation(); toggle("capstone"); }} style={{ cursor: "pointer" }}>
                <Icons.Check size={14} color={T.accent} />
              </span>
            ) : (
              <span onClick={e => { e.stopPropagation(); toggle("capstone"); }}
                style={{ width: 14, height: 14, borderRadius: "50%", border: `1px solid ${T.border}`, cursor: "pointer" }} />
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top Bar */}
        <div style={{
          height: 48, display: "flex", alignItems: "center", padding: "0 20px",
          borderBottom: `1px solid ${T.border}`, background: T.surface, flexShrink: 0,
        }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: "none", border: "none", color: T.textDim, cursor: "pointer", fontFamily: font, fontSize: 16, padding: "4px 8px", marginRight: 12 }}
          >
            ☰
          </button>
          <span style={{ fontFamily: font, fontSize: 12, color: T.textDim }}>
            {showCapstone ? "Integration Lab" : currentTopic ? `${currentTopic.group} / ${currentTopic.title}` : "Select a topic"}
          </span>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px 48px", maxWidth: 820 }}>
          {showCapstone ? (
            <IntegrationView />
          ) : currentTopic ? (
            <TopicView topic={currentTopic} />
          ) : (
            /* Welcome Screen */
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", textAlign: "center" }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16, background: T.accentDim,
                display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20,
                animation: "glow 3s ease infinite",
              }}>
                <Icons.Router size={36} color={T.accent} />
              </div>
              <h1 style={{ fontFamily: fontSans, fontSize: 28, color: T.textBright, fontWeight: 700, marginBottom: 8 }}>
                NetLab<span style={{ color: T.accent }}>Pro</span>
              </h1>
              <p style={{ fontFamily: fontSans, fontSize: 15, color: T.textDim, maxWidth: 500, lineHeight: 1.6, marginBottom: 24 }}>
                22 interactive labs covering VLANs, STP, OSPF, BGP, MPLS, security, wireless, and more — culminating in a full enterprise capstone integration lab.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 520 }}>
                {groups.map(g => <Badge key={g} color={T.textDim}>{g}</Badge>)}
                <Badge color={T.accent}>CAPSTONE</Badge>
              </div>
              <p style={{ fontFamily: fontSans, fontSize: 13, color: T.textDim, marginTop: 24 }}>
                ← Select a topic from the sidebar to begin
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
