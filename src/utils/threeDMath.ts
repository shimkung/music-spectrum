export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Vertex3D {
  pos: Point3D;
  normal: Vector3D;
}

/**
 * Rotate a 3D point around the X axis
 */
export const rotateX = (p: Point3D, angle: number): Point3D => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x,
    y: p.y * cos - p.z * sin,
    z: p.y * sin + p.z * cos
  };
};

/**
 * Rotate a 3D point around the Y axis
 */
export const rotateY = (p: Point3D, angle: number): Point3D => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos + p.z * sin,
    y: p.y,
    z: -p.x * sin + p.z * cos
  };
};

/**
 * Rotate a 3D point around the Z axis
 */
export const rotateZ = (p: Point3D, angle: number): Point3D => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos - p.y * sin,
    y: p.x * sin + p.y * cos,
    z: p.z
  };
};

/**
 * Rotate a 3D vector (normal) - same math as rotating a point
 */
export const rotateVector = (v: Vector3D, ax: number, ay: number, az: number): Vector3D => {
  let rotated = { x: v.x, y: v.y, z: v.z };
  
  // X-Rotate
  if (ax !== 0) {
    const rx = rotateX(rotated, ax);
    rotated = { x: rx.x, y: rx.y, z: rx.z };
  }
  // Y-Rotate
  if (ay !== 0) {
    const ry = rotateY(rotated, ay);
    rotated = { x: ry.x, y: ry.y, z: ry.z };
  }
  // Z-Rotate
  if (az !== 0) {
    const rz = rotateZ(rotated, az);
    rotated = { x: rz.x, y: rz.y, z: rz.z };
  }
  
  return rotated;
};

/**
 * Generate 3D Torus (Donut) vertices and normals
 */
export const generateTorus = (R1: number, R2: number, stepsU = 60, stepsV = 30): Vertex3D[] => {
  const vertices: Vertex3D[] = [];
  
  for (let i = 0; i < stepsU; i++) {
    const theta = (i * 2 * Math.PI) / stepsU; // Angle for outer ring
    const cosTheta = Math.cos(theta);
    const sinTheta = Math.sin(theta);
    
    for (let j = 0; j < stepsV; j++) {
      const phi = (j * 2 * Math.PI) / stepsV; // Angle for inner tube
      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      
      // 3D Position
      const x = (R1 + R2 * cosPhi) * cosTheta;
      const y = (R1 + R2 * cosPhi) * sinTheta;
      const z = R2 * sinPhi;
      
      // Surface Normal vector
      const nx = cosPhi * cosTheta;
      const ny = cosPhi * sinTheta;
      const nz = sinPhi;
      
      vertices.push({
        pos: { x, y, z },
        normal: { x: nx, y: ny, z: nz }
      });
    }
  }
  
  return vertices;
};

/**
 * Generate 3D Sphere vertices and normals
 */
export const generateSphere = (radius: number, stepsLat = 24, stepsLng = 48): Vertex3D[] => {
  const vertices: Vertex3D[] = [];
  
  for (let i = 0; i <= stepsLat; i++) {
    const lat = (i * Math.PI) / stepsLat - Math.PI / 2; // -pi/2 to pi/2
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    
    for (let j = 0; j < stepsLng; j++) {
      const lng = (j * 2 * Math.PI) / stepsLng; // 0 to 2pi
      const cosLng = Math.cos(lng);
      const sinLng = Math.sin(lng);
      
      // 3D Position on sphere surface
      const x = radius * cosLat * cosLng;
      const y = radius * cosLat * sinLng;
      const z = radius * sinLat;
      
      // Normal vector is simply normalized position
      const nx = x / radius;
      const ny = y / radius;
      const nz = z / radius;
      
      vertices.push({
        pos: { x, y, z },
        normal: { x: nx, y: ny, z: nz }
      });
    }
  }
  
  return vertices;
};

/**
 * Generate 3D Cube vertices (represented as point cloud) and normals
 */
export const generateCube = (size: number, density = 15): Vertex3D[] => {
  const vertices: Vertex3D[] = [];
  const half = size / 2;
  const step = size / density;
  
  // Cube has 6 faces. We will populate points on each face.
  const faces = [
    // Front face (Z = half, Normal = [0,0,1])
    { nz: 1, nx: 0, ny: 0, getPos: (u: number, v: number) => ({ x: u, y: v, z: half }) },
    // Back face (Z = -half, Normal = [0,0,-1])
    { nz: -1, nx: 0, ny: 0, getPos: (u: number, v: number) => ({ x: -u, y: v, z: -half }) },
    // Right face (X = half, Normal = [1,0,0])
    { nx: 1, ny: 0, nz: 0, getPos: (u: number, v: number) => ({ x: half, y: u, z: v }) },
    // Left face (X = -half, Normal = [-1,0,0])
    { nx: -1, ny: 0, nz: 0, getPos: (u: number, v: number) => ({ x: -half, y: -u, z: v }) },
    // Top face (Y = half, Normal = [0,1,0])
    { ny: 1, nx: 0, nz: 0, getPos: (u: number, v: number) => ({ x: u, y: half, z: v }) },
    // Bottom face (Y = -half, Normal = [0,-1,0])
    { ny: -1, nx: 0, nz: 0, getPos: (u: number, v: number) => ({ x: u, y: -half, z: -v }) }
  ];
  
  for (const face of faces) {
    for (let i = 0; i <= density; i++) {
      const u = -half + i * step;
      for (let j = 0; j <= density; j++) {
        const v = -half + j * step;
        
        vertices.push({
          pos: face.getPos(u, v),
          normal: { x: face.nx, y: face.ny, z: face.nz }
        });
      }
    }
  }
  
  return vertices;
};
