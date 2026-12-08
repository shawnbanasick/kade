// "n factors" label shown at the left of each level (no handles, not interactive)
const LevelLabelNode = ({ data }) => (
  <div
    style={{
      width: 110,
      textAlign: 'right',
      fontSize: 12,
      lineHeight: '20px',
      color: '#333',
      pointerEvents: 'none',
    }}
  >
    {data.label}
  </div>
);

export default LevelLabelNode;
