import React from 'react';

const Schedule = () => {
  const scheduleItems = [
    {
      time: '09:30',
      title: 'Design Review',
      subtitle: 'Team organization',
    },
    {
      time: '10:30',
      title: 'Meeting',
      subtitle: 'Product solution',
    },
    {
      time: '11:00',
      title: 'Discussion',
      subtitle: 'Development team',
    },
    {
      time: '11:30',
      title: 'Interview',
      subtitle: 'New candidate',
    },
  ];

  return (
    <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
      <h3 className="text-white text-xl font-medium mb-8">Schedule</h3>
      
      <div className="space-y-6">
        {scheduleItems.map((item, index) => (
          <div key={index} className="flex items-start">
            <div className="text-yellow-400 font-mono text-lg font-medium w-16 flex-shrink-0">{item.time}</div>
            <div className="ml-6 border-l-2 border-gray-600 pl-6 flex-1">
              <div className="text-white font-medium text-base">{item.title}</div>
              <div className="text-gray-400 text-sm mt-1">{item.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Schedule;