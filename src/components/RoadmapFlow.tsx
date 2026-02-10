import React, { useState, useEffect } from 'react';
import ReactFlow, {
  useNodesState,
  useEdgesState,
  addEdge,
  Controls,
  Background,
  ConnectionLineType,
  Panel
} from 'reactflow';
import type { Connection, Edge, Node } from 'reactflow';
import { ReactFlowProvider } from 'reactflow';
import dagre from 'dagre';
import 'reactflow/dist/style.css';
import RoadmapNode from './RoadmapNode';

// Define types for our roadmap data
interface Topic {
  id: string;
  title: string;
  description: string;
  resources: string[];
  type: 'topic' | 'subtopic';
  dependencies?: string[];
}

interface RoadmapNodeData {
  label: string;
  type?: string;
  description?: string;
  resources?: string[];
  onClick?: () => void;
}

// Define the layout algorithm using Dagre
const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // Configure the graph layout (TB = Top to Bottom)
  dagreGraph.setGraph({
    rankdir: 'TB',
    nodesep: 50,
    ranksep: 100,
    marginx: 20,
    marginy: 20
  });

  // Add nodes to the graph
  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 180, height: 60 });
  });

  // Add edges to the graph
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  // Run the layout algorithm
  dagre.layout(dagreGraph);

  // Update node positions based on layout
  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.position = {
      x: nodeWithPosition.x - 90, // Adjust for node width
      y: nodeWithPosition.y - 30  // Adjust for node height
    };
  });

  return { nodes, edges };
};

// Define the initial roadmap data
const initialRoadmapData: Topic[] = [
  // Internet section
  { id: 'internet', title: 'Internet', description: 'How the internet works', resources: [], type: 'topic' },
  { id: 'how-internet-works', title: 'How does the internet work?', description: 'Understanding how the internet works, including protocols, DNS, and HTTP', resources: ['https://developer.mozilla.org/en-US/docs/Learn/Common_questions/Web_mechanics/How_does_the_Internet_work', 'https://www.cloudflare.com/learning/network-layer/how-does-the-internet-work/', 'https://www.youtube.com/watch?v=zN8YNNHcZa0'], type: 'subtopic', dependencies: ['internet'] },
  { id: 'what-is-http', title: 'What is HTTP?', description: 'Understanding the Hypertext Transfer Protocol', resources: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', 'https://http.dev/', 'https://www.youtube.com/watch?v=eesqK59rhGA'], type: 'subtopic', dependencies: ['internet'] },
  { id: 'what-is-domain-name', title: 'What is Domain Name?', description: 'Understanding domain names and how they work', resources: ['https://developer.mozilla.org/en-US/docs/Learn/Common_questions/Web_mechanics/What_is_a_domain_name', 'https://www.cloudflare.com/learning/dns/glossary/what-is-a-domain-name/', 'https://www.youtube.com/watch?v=7XEBY47Z-7Q'], type: 'subtopic', dependencies: ['internet'] },
  { id: 'what-is-hosting', title: 'What is hosting?', description: 'Understanding web hosting and deployment', resources: ['https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/Website_basics#web_hosting', 'https://www.youtube.com/watch?v=630a_TqJYRc', 'https://www.freecodecamp.org/news/how-to-host-a-website/'], type: 'subtopic', dependencies: ['internet'] },
  { id: 'dns', title: 'DNS and how it works?', description: 'Understanding the Domain Name System', resources: ['https://developer.mozilla.org/en-US/docs/Learn/Common_questions/Web_mechanics/DNS_and_HTTP', 'https://www.cloudflare.com/learning/dns/what-is-dns/', 'https://www.youtube.com/watch?v=72snZa0iH9A'], type: 'subtopic', dependencies: ['internet'] },
  { id: 'browsers', title: 'Browsers and how they work?', description: 'Understanding how web browsers work', resources: ['https://developer.mozilla.org/en-US/docs/Web/Browser', 'https://www.youtube.com/watch?v=KNQoP9wT9NM', 'https://www.freecodecamp.org/news/how-browsers-work/'], type: 'subtopic', dependencies: ['internet'] },

  // HTML section
  { id: 'html', title: 'HTML', description: 'Learning HTML - the structure of web pages', resources: ['https://developer.mozilla.org/en-US/docs/Web/HTML', 'https://www.w3schools.com/html/', 'https://www.freecodecamp.org/learn/responsive-web-design/'], type: 'topic', dependencies: ['internet'] },
  
  // CSS section
  { id: 'css', title: 'CSS', description: 'Learning CSS - styling web pages', resources: ['https://developer.mozilla.org/en-US/docs/Web/CSS', 'https://www.w3schools.com/css/', 'https://css-tricks.com/'], type: 'topic', dependencies: ['html'] },
  
  // JavaScript section
  { id: 'javascript', title: 'JavaScript', description: 'Learning JavaScript - the programming language of the web', resources: ['https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'https://javascript.info/', 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/'], type: 'topic', dependencies: ['css'] },
  
  // Frameworks section
  { id: 'frameworks', title: 'Learn a Framework', description: 'Choose a frontend framework', resources: [], type: 'topic', dependencies: ['javascript'] },
  { id: 'react', title: 'React', description: 'Learning React - a JavaScript library for building user interfaces', resources: ['https://react.dev/', 'https://www.freecodecamp.org/learn/front-end-development-libraries/#react', 'https://react-tutorial.app/'], type: 'subtopic', dependencies: ['frameworks'] },
  { id: 'vue', title: 'Vue.js', description: 'Learning Vue.js - a progressive JavaScript framework', resources: ['https://vuejs.org/', 'https://www.vuemastery.com/', 'https://www.freecodecamp.org/news/vue-js-introduction-for-beginners/'], type: 'subtopic', dependencies: ['frameworks'] },
  { id: 'angular', title: 'Angular', description: 'Learning Angular - a platform for building mobile and desktop web applications', resources: ['https://angular.io/', 'https://angular-university.io/', 'https://www.freecodecamp.org/news/tag/angular/'], type: 'subtopic', dependencies: ['frameworks'] },
  { id: 'svelte', title: 'Svelte', description: 'Learning Svelte - a component framework', resources: ['https://svelte.dev/', 'https://www.youtube.com/watch?v=rv3Yq-B8qp4', 'https://www.freecodecamp.org/news/learn-svelte/'], type: 'subtopic', dependencies: ['frameworks'] },
  
  // Package Managers
  { id: 'package-managers', title: 'Package Managers', description: 'Learning package managers like npm, yarn, pnpm', resources: ['https://docs.npmjs.com/', 'https://yarnpkg.com/', 'https://pnpm.io/'], type: 'topic', dependencies: ['javascript'] },
  { id: 'npm', title: 'npm', description: 'Learning npm - the package manager for JavaScript', resources: ['https://docs.npmjs.com/', 'https://www.youtube.com/watch?v=fBNz5xF-Kx4', 'https://nodesource.com/blog/an-absolute-beginners-guide-to-using-npm/'], type: 'subtopic', dependencies: ['package-managers'] },
  { id: 'yarn', title: 'yarn', description: 'Learning Yarn - a fast, reliable, and secure dependency management', resources: ['https://yarnpkg.com/', 'https://www.youtube.com/watch?v=DLmP7w_222M', 'https://www.telerik.com/blogs/yarn-vs-npm'], type: 'subtopic', dependencies: ['package-managers'] },
  { id: 'pnpm', title: 'pnpm', description: 'Learning pnpm - fast, disk space efficient package manager', resources: ['https://pnpm.io/', 'https://www.youtube.com/watch?v=HhmYfO8ZDw0', 'https://www.smashingmagazine.com/2023/03/comprehensive-guide-package-managers/'], type: 'subtopic', dependencies: ['package-managers'] },
  
  // Version Control
  { id: 'version-control', title: 'Version Control', description: 'Learning version control with Git', resources: ['https://git-scm.com/doc', 'https://www.atlassian.com/git', 'https://www.freecodecamp.org/news/git-and-github-for-beginners/'], type: 'topic', dependencies: ['javascript'] },
  { id: 'git', title: 'Git', description: 'Learning Git - the version control system', resources: ['https://git-scm.com/doc', 'https://www.atlassian.com/git/tutorials', 'https://www.freecodecamp.org/news/git-and-github-crash-course/'], type: 'subtopic', dependencies: ['version-control'] },
  
  // VCS Hosting
  { id: 'vcs-hosting', title: 'VCS Hosting', description: 'Learning VCS hosting platforms like GitHub, GitLab', resources: ['https://guides.github.com/', 'https://docs.gitlab.com/', 'https://www.youtube.com/watch?v=SWYqp7iY_Tc'], type: 'topic', dependencies: ['version-control'] },
  { id: 'github', title: 'GitHub', description: 'Learning GitHub - the world\'s leading software development platform', resources: ['https://guides.github.com/', 'https://www.youtube.com/watch?v=nhNq2kIvi9s', 'https://www.freecodecamp.org/news/git-and-github-for-beginners/'], type: 'subtopic', dependencies: ['vcs-hosting'] },
  { id: 'gitlab', title: 'GitLab', description: 'Learning GitLab - complete DevOps platform', resources: ['https://docs.gitlab.com/', 'https://about.gitlab.com/', 'https://www.youtube.com/watch?v=9GKD84KmD10'], type: 'subtopic', dependencies: ['vcs-hosting'] },
  
  // Linters & Formatters
  { id: 'linters-formatters', title: 'Linters & Formatters', description: 'Learning code quality tools like ESLint, Prettier', resources: ['https://eslint.org/', 'https://prettier.io/', 'https://www.youtube.com/watch?v=6YqEqP3MmoU'], type: 'topic', dependencies: ['javascript'] },
  { id: 'prettier', title: 'Prettier', description: 'Learning Prettier - an opinionated code formatter', resources: ['https://prettier.io/', 'https://www.youtube.com/watch?v=Qy1QCdbD1rY', 'https://www.freecodecamp.org/news/code-formatting-with-prettier/'], type: 'subtopic', dependencies: ['linters-formatters'] },
  { id: 'eslint', title: 'ESLint', description: 'Learning ESLint - the pluggable linting utility for JavaScript', resources: ['https://eslint.org/', 'https://www.youtube.com/watch?v=8tu6LW6mE4k', 'https://www.freecodecamp.org/news/javascript-linting-with-eslint-tutorial/'], type: 'subtopic', dependencies: ['linters-formatters'] },
  
  // Module Bundlers
  { id: 'module-bundlers', title: 'Module Bundlers', description: 'Learning module bundlers like Webpack, Vite, Rollup', resources: ['https://webpack.js.org/', 'https://vitejs.dev/', 'https://rollupjs.org/'], type: 'topic', dependencies: ['javascript'] },
  { id: 'webpack', title: 'Webpack', description: 'Learning Webpack - the module bundler', resources: ['https://webpack.js.org/', 'https://www.youtube.com/watch?v=lziuNMk_8eQ', 'https://webpack.js.org/guides/getting-started/'], type: 'subtopic', dependencies: ['module-bundlers'] },
  { id: 'vite', title: 'Vite', description: 'Learning Vite - next generation frontend tooling', resources: ['https://vitejs.dev/', 'https://www.youtube.com/watch?v=UJnAYWAZG3M', 'https://vitejs.dev/guide/'], type: 'subtopic', dependencies: ['module-bundlers'] },
  { id: 'rollup', title: 'Rollup', description: 'Learning Rollup - a module bundler for JavaScript', resources: ['https://rollupjs.org/', 'https://www.youtube.com/watch?v=0Q4Nh6jcL-Q', 'https://www.sitepoint.com/rollup-tutorial/'], type: 'subtopic', dependencies: ['module-bundlers'] },
  
  // Testing
  { id: 'testing', title: 'Testing', description: 'Learning testing frameworks like Jest, Vitest, Cypress', resources: ['https://jestjs.io/', 'https://vitest.dev/', 'https://www.cypress.io/'], type: 'topic', dependencies: ['javascript'] },
  { id: 'jest', title: 'Jest', description: 'Learning Jest - delightful JavaScript testing', resources: ['https://jestjs.io/', 'https://www.youtube.com/watch?v=7m5eVe4mYIw', 'https://www.freecodecamp.org/news/how-to-write-unit-tests-in-jest/'], type: 'subtopic', dependencies: ['testing'] },
  { id: 'vitest', title: 'Vitest', description: 'Learning Vitest - a blazing fast unit test framework', resources: ['https://vitest.dev/', 'https://www.youtube.com/watch?v=7m5eVe4mYIw', 'https://www.vitest.dev/guide/'], type: 'subtopic', dependencies: ['testing'] },
  { id: 'cypress', title: 'Cypress', description: 'Learning Cypress - a next generation front end testing tool', resources: ['https://www.cypress.io/', 'https://www.youtube.com/watch?v=5XCUzseuZuA', 'https://docs.cypress.io/guides/getting-started/installing-cypress'], type: 'subtopic', dependencies: ['testing'] },
];

const nodeTypes = { roadmap: RoadmapNode };

const RoadmapFlow: React.FC<{ onTopicClick: (topic: Topic) => void }> = ({ onTopicClick }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<RoadmapNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialize nodes and edges
  useEffect(() => {
    // Create nodes from the roadmap data
    const newNodes: Node<RoadmapNodeData>[] = initialRoadmapData.map((item) => ({
      id: item.id,
      type: 'roadmap',
      position: { x: 0, y: 0 }, // Position will be set by layout
      data: {
        label: item.title,
        type: item.type,
        description: item.description,
        resources: item.resources,
        onClick: () => handleTopicClick(item)
      }
    }));

    // Create edges based on dependencies
    const newEdges: Edge[] = initialRoadmapData
      .filter(item => item.dependencies && item.dependencies.length > 0)
      .flatMap(item => 
        item.dependencies!.map(depId => ({
          id: `e-${depId}-${item.id}`,
          source: depId,
          target: item.id,
          animated: false,
          style: {
            stroke: '#2b78e4',
            strokeWidth: 3,
            strokeDasharray: item.type === 'subtopic' ? '1, 8' : undefined
          },
          type: 'bezier' // This creates the curved edges
        }))
      );

    // Apply layout
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(newNodes, newEdges);

    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, []);

  const handleTopicClick = (topic: Topic) => {
    setSelectedTopic(topic);
    setIsSidebarOpen(true);
    onTopicClick(topic);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    setSelectedTopic(null);
  };

  const onConnect = (params: Connection) => {
    const newEdge = {
      ...params,
      type: 'bezier',
      style: { stroke: '#2b78e4', strokeWidth: 3 }
    };
    setEdges((eds) => addEdge(newEdge, eds));
  };

  return (
    <div className="relative w-full h-[800px] bg-white rounded-lg shadow-sm theme-bg1 theme-textfg">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.Bezier}
        fitView
        fitViewOptions={{
          padding: 0.5,
          includeHiddenNodes: true,
          duration: 500
        }}
        panOnDrag={true}
        zoomOnScroll={true}
        preventScrolling={true}
        className="rounded-lg"
      >
        <Controls />
        <Background gap={12} size={1} />

        <Panel position="top-center" className="bg-white p-2 rounded shadow">
          <h2 className="text-lg font-bold theme-textfg">Frontend Development Roadmap</h2>
        </Panel>
      </ReactFlow>

      {/* Sidebar for topic details */}
      <div
        className={`fixed top-0 right-0 h-full w-96 bg-white shadow-lg z-50 transform transition-transform ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
        } theme-bg1 theme-textfg`}
      >
        {selectedTopic && (
          <div className="p-6 h-full overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold theme-textfg">{selectedTopic.title}</h3>
              <button
                onClick={closeSidebar}
                className="text-gray-500 hover:text-gray-700 theme-textfg"
              >
                ✕
              </button>
            </div>

            <p className="mb-4 theme-textfg">{selectedTopic.description}</p>

            <h4 className="font-semibold mb-2 theme-textfg">Resources:</h4>
            <ul className="space-y-2">
              {selectedTopic.resources.map((resource, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-2">•</span>
                  <a
                    href={resource}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline theme-textfg"
                  >
                    {resource}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-4 border-t border-gray-200 theme-border-grey0">
              <button
                className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue"
                onClick={() => alert(`Marking ${selectedTopic.title} as completed`)}
              >
                Mark as Completed
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Overlay when sidebar is open */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeSidebar}
        ></div>
      )}
    </div>
  );
};

const RoadmapFlowWrapper: React.FC<{ onTopicClick: (topic: Topic) => void }> = ({ onTopicClick }) => (
  <ReactFlowProvider>
    <RoadmapFlow onTopicClick={onTopicClick} />
  </ReactFlowProvider>
);

export default RoadmapFlowWrapper;