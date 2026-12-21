// Orthographic wireframe illustrations for the five grade covers.
(() => {
  const {sin, cos, PI, hypot} = Math;
  const tau = 2 * PI;
  function project([x,y,z], tilt, turn, roll) {
    [x,z] = [x*cos(turn) + z*sin(turn), z*cos(turn) - x*sin(turn)];
    [y,z] = [y*cos(tilt) - z*sin(tilt), z*cos(tilt) + y*sin(tilt)];
    return [x*cos(roll)-y*sin(roll), y*cos(roll)+x*sin(roll), z];
  }

  function draw(canvas, orientation, surfaces) {
    const ctx = canvas.getContext('2d');
    const ink = getComputedStyle(canvas).color;
    const faces = [];
    let extent = 0;
    for (const [columns, rows, position] of surfaces) {
      const lattice = Array.from({length: columns+1}, (_,i) =>
        Array.from({length: rows+1}, (_,j) => {
          const point = project(position(i/columns,j/rows), ...orientation);
          extent = Math.max(extent, Math.abs(point[0]), Math.abs(point[1]));
          return point;
        }));
      for (let i=0; i<columns; i++) {
        for (let j=0; j<rows; j++) {
          const points = [lattice[i][j], lattice[i+1][j], lattice[i+1][j+1], lattice[i][j+1]];
          faces.push({points, depth: points.reduce((sum,p) => sum + p[2], 0)/4});
        }
      }
    }
    const scale = 294/extent;
    ctx.translate(300,300);
    ctx.scale(scale,scale);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2/scale;
    ctx.strokeStyle = ink;
    for (const {points,depth} of faces.sort((a,b) => a.depth-b.depth)) {
      ctx.beginPath();
      for (const [x,y] of points) ctx.lineTo(x,y);
      ctx.closePath();
      ctx.fillStyle = '#fff';
      ctx.globalAlpha = .9;
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.globalAlpha = Math.max(.02,.15 - .10*depth/extent);
      ctx.fill();
      ctx.globalAlpha = .87;
      ctx.stroke();
    }
  }

  function knot(t) {
    return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
  }
  function tube(u,v) {
    const t = tau*u;
    const origin = knot(t);
    const tangent = knot(t+.001).map((value,i) => value-origin[i]);
    const [x,y,z] = tangent.map(n => n/hypot(...tangent));
    const r = hypot(x,y);
    const a = [-y/r,x/r,0];
    const b = [-x*z/r,-y*z/r,r];
    return origin.map((n,i) => n + .69*(a[i]*cos(tau*v)+b[i]*sin(tau*v)));
  }

  const covers = [
    [[.52,-.65,-.13], [0,1,2].flatMap(axis => [-1,1].map(side => [10,10,(u,v) => {
      const point = [2*u-1,2*v-1];
      point.splice(axis,0,side);
      return point;
    }]))],
    [[.32,0,-.44], [[34,20,(u,v) => [cos(tau*u)*sin(PI*v),cos(PI*v),sin(tau*u)*sin(PI*v)]]]],
    [[.68,0,.54], [[42,16,(u,v) => {
      const r = 1+.435*cos(tau*v);
      return [cos(tau*u)*r,.435*sin(tau*v),sin(tau*u)*r];
    }]]],
    [[.37,-.45,.31], [[24,24,(u,v) => {
      const x = 2*u-1, z = 2*v-1;
      return [x, .85*(x*x-z*z), z];
    }]]],
    [[.19,.18,-.4], [[96,12,tube]]]
  ];
  document.querySelectorAll('.grade canvas').forEach((canvas,i) => draw(canvas,...covers[i]));
})();
