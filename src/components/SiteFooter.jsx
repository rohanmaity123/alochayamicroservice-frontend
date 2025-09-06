import React from 'react';
import dayjs from 'dayjs';

const SiteFooter = () => {

  return (
    <>
      {/* outer-footerBottom */}
      <div className="mainDashboard-footer">
        <p className='text-center'>Copyright © {dayjs().format('YYYY')}   ALOCHHAYA MICRO CARE FOUNDATION. All Rights Reserved</p>
      </div>
    </>
  );
};


export default SiteFooter;
