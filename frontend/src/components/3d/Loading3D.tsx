import React from 'react';

const Loading3D: React.FC = () => {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#cccccc" />
      </mesh>
    </group>
  );
};

export default Loading3D;
