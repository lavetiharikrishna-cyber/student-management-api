const courses = [
  {
    id: 1,
    name: "Computer Science",
    description: "Programming, algorithms, and computer systems."
  },
  {
    id: 2,
    name: "Information Technology",
    description: "Information systems, networks, and technology."
  },
  {
    id: 3,
    name: "Business Administration",
    description: "Business operations, management, and leadership."
  },
  {
    id: 4,
    name: "Data Science",
    description: "Data analysis, statistics, and machine learning."
  }
];

function getCourses(req, res) {
  res.status(200).json({
    success: true,
    message: "Courses retrieved successfully",
    data: courses
  });
}

module.exports = { getCourses };
