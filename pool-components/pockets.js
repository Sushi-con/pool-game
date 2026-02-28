const createPockets = (matter) => {
  const { Bodies } = matter;

  //==Create pocket sensors at each of the 6 pocket locations==//
  const createPocket = (x, y, radius = 15) => {
    return Bodies.circle(x, y, radius, {
      isStatic: true,
      isSensor: true, // This makes it a detector, not a physical collision
      label: 'pocket',
      render: {
        fillStyle: 'rgba(0, 0, 0, 0.8)'
      }
    });
  };

  //==6 pockets: 4 corners + 2 middle pockets==//
  const topLeft = createPocket(50, 50);
  const middleRight = createPocket(32, 360);
  const topRight = createPocket(362, 50);
  
  const bottomLeft = createPocket(50, 670);
  const middleLeft = createPocket(378, 360);
  const bottomRight = createPocket(362, 670);

  return [
    topLeft,
    middleRight,
    topRight,
    bottomLeft,
    middleLeft,
    bottomRight
  ];
};

export default createPockets;
