import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

interface RoadmapNodeData {
  label: string;
  type?: string;
  description?: string;
  resources?: string[];
  onClick?: () => void;
}

type RoadmapNodeProps = NodeProps<RoadmapNodeData>;

const RoadmapNode: React.FC<RoadmapNodeProps> = ({ data, isConnectable }) => {
  const isTopic = data.type === 'topic';
  const isSubtopic = data.type === 'subtopic';

  // Determine colors based on Everforest theme
  let bgColor = 'theme-bg1'; // Default color
  let textColor = 'theme-textfg';
  let borderColor = 'theme-border-grey0';

  if (isTopic) {
    bgColor = 'theme-bg1';
    borderColor = 'theme-border-grey0';
  } else if (isSubtopic) {
    bgColor = 'theme-bg2';
    borderColor = 'theme-border-grey0';
  }

  return (
    <div
      className={`px-4 py-2 rounded-lg shadow-md border-2 min-w-[180px] text-center cursor-pointer transition-all hover:scale-105 hover:shadow-lg ${bgColor} ${borderColor} ${textColor}`}
      onClick={data.onClick}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--fg)' }}
        onConnect={(params) => console.log('handle onConnect', params)}
        isConnectable={isConnectable}
      />
      <div className="font-medium text-sm">{data.label}</div>
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--fg)' }}
        isConnectable={isConnectable}
      />
    </div>
  );
};

export default memo(RoadmapNode);