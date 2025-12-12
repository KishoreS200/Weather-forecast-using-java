import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock WebGL context for Three.js
HTMLCanvasElement.prototype.getContext = function(contextType: string) {
  if (contextType === 'webgl' || contextType === 'webgl2') {
    return {
      createShader: () => ({ deleteShader: () => {} }),
      shaderSource: () => {},
      compileShader: () => {},
      getShaderParameter: () => true,
      createProgram: () => ({ 
        deleteProgram: () => {},
        linkProgram: () => {},
        useProgram: () => {},
      }),
      createVertexArray: () => ({}),
      bindVertexArray: () => {},
      createBuffer: () => ({}),
      bindBuffer: () => {},
      bufferData: () => {},
      createVertexAttrib: () => ({}),
      enableVertexAttribArray: () => {},
      vertexAttribPointer: () => {},
      createElementBuffer: () => ({}),
      bindElementBuffer: () => {},
      drawElements: () => {},
      drawArrays: () => {},
      createTexture: () => ({}),
      bindTexture: () => {},
      texImage2D: () => {},
      texParameteri: () => {},
      createFramebuffer: () => ({}),
      bindFramebuffer: () => {},
      framebufferTexture2D: () => {},
      createRenderbuffer: () => ({}),
      bindRenderbuffer: () => {},
      renderbufferStorage: () => {},
      framebufferRenderbuffer: () => {},
      checkFramebufferStatus: () => 0,
      clear: () => {},
      clearColor: () => {},
      viewport: () => {},
      enable: () => {},
      disable: () => {},
      depthFunc: () => {},
      cullFace: () => {},
      blendFunc: () => {},
      uniform1f: () => {},
      uniform1i: () => {},
      uniformMatrix4fv: () => {},
      getExtension: () => ({}),
      canvas: { width: 800, height: 600 },
      drawingBufferWidth: 800,
      drawingBufferHeight: 600,
    };
  }
  return null;
};

// Mock URL.createObjectURL and revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock file system access
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({}),
  })
);
