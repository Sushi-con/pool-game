const bounds = (matter) => {
  const { Bodies } = matter;

  //==Helper function to create static bodies with standard properties==//
  const createWall = (x, y, width, height, options = {}) => {
    return matter.Bodies.rectangle(x, y, width, height, {
      isStatic: true,
      restitution: 0.98,
      friction: 0,
      frictionStatic: 0,
      density: .5,
      render: { fillStyle: 'transparent' },
      ...options,
    });
  };

  const createCorner = (x, y, width, height, angle, options = {}) => {
    return matter.Bodies.trapezoid(x, y, width, height, angle, {
      isStatic: true,
      restitution: 0.98,
      friction: 0,
      frictionStatic: 0,
      density: .5,
      render: { fillStyle: 'transparent' },
      ...options,
    });
  };

  //==Create all boundary walls and corners==//
  const ground = createWall(13, 511, 76, 261.1);
  const ground2 = createWall(398, 511, 76, 261.1);
  
  const roof = createWall(13, 209, 76, 261.1);
  const roof2 = createWall(398, 209, 76, 261.1);
  
  const wall = createWall(206, 17, 261.1, 76);
  const wall2 = createWall(206, 703, 261.1, 76);
  

  const cornerRoof = createCorner(45, 390, 21, 11.2, -0.4, {angle: 4.71});
  const cornerRoof2 = createCorner(366, 390, 21, 11.2, -0.4, {angle: 1.57});
  const cornerRoof3 = createCorner(78, 42, 45.5, 21, 0.9, { angle: 3.14 });
  const cornerRoof4 = createCorner(333, 42, 45.5, 21, 0.9, { angle: 3.14 });
  

  const cornerGround = createCorner(45, 334, 21, 11.2, 0.4, {angle: 1.57});
  const cornerGround2 = createCorner(366, 334, 21, 11.2, 0.4, {angle: 4.71});
  const cornerGround3 = createCorner(78, 678, 45.5, 21, 0.9);
  const cornerGround4 = createCorner(333, 678, 45.5, 21, 0.9);
  

  const cornerWall = createCorner(38, 82, 45.5, 21, 0.9, { angle: 1.57 });
  const cornerWall2 = createCorner(38, 638, 45.5, 21, 0.9, { angle: 1.57 });
  const cornerWall3 = createCorner(373, 82, 45.5, 21, 0.9, { angle: -1.57 });
  const cornerWall4 = createCorner(373, 638, 45.5, 21, 0.9, { angle: -1.57 });

  return [
    ground, ground2,
    roof, roof2,
    wall, wall2,
    cornerRoof, cornerRoof2, cornerRoof3, cornerRoof4,
    cornerGround, cornerGround2, cornerGround3, cornerGround4,
    cornerWall, cornerWall2, cornerWall3, cornerWall4,
  ];
};

export default bounds;