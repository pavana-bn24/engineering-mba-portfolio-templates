export const hoverScale = {
  whileHover: { scale: 1.03 },
  whileTap: { scale: 0.97 },
  transition: { type: "spring", stiffness: 400, damping: 17 },
};

export const hoverLift = {
  whileHover: { y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" },
  whileTap: { y: 0 },
  transition: { type: "spring", stiffness: 300, damping: 20 },
};

export const hoverGlow = {
  whileHover: {
    boxShadow: "0 0 24px rgba(39, 196, 106, 0.3)",
  },
  transition: { duration: 0.3 },
};

export const hoverBorder = {
  whileHover: {
    borderColor: "rgba(39, 196, 106, 0.5)",
  },
  transition: { duration: 0.3 },
};
