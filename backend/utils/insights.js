exports.generateInsights = (studentData) => {
    let insights = [];
    if(studentData.attendance < 75) {
       insights.push("Student at risk due to low attendance.");
    }
    if(studentData.marksImprovement > 0) {
       insights.push(`Performance increased by ${studentData.marksImprovement}%`);
    }
    return insights;
};
