import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { type RootState } from '../../features/store';
import { ImageIcon, SmileIcon, VideoIcon } from 'lucide-react';

import CreatePostModal from './CreatePostModal';

const CreatePost = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <>
      <div className="bg-fb-white p-4 rounded-lg shadow-sm mb-4">
        <div className="flex gap-2 mb-4">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
             <img 
               src={user?.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user?.fullName}&background=random&size=40`} 
               alt="User" 
               className="w-full h-full object-cover" 
             />
          </div>
          <div 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 bg-gray-100 hover:bg-gray-200 rounded-full px-4 py-2 flex items-center cursor-pointer text-gray-500"
          >
            {user?.fullName || 'Bạn'} ơi, bạn đang nghĩ gì thế?
          </div>
        </div>
      
      <div className="flex border-t pt-3 justify-between">
        <button className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-md transition-colors flex-1 justify-center">
          <VideoIcon className="text-red-500" size={24} />
          <span className="text-fb-gray font-semibold text-sm">Video trực tiếp</span>
        </button>
        <button className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-md transition-colors flex-1 justify-center">
          <ImageIcon className="text-green-500" size={24} />
          <span className="text-fb-gray font-semibold text-sm">Ảnh/video</span>
        </button>
        <button className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-md transition-colors flex-1 justify-center">
          <SmileIcon className="text-yellow-500" size={24} />
          <span className="text-fb-gray font-semibold text-sm">Cảm xúc/hoạt động</span>
        </button>
      </div>
    </div>

    {isModalOpen && <CreatePostModal onClose={() => setIsModalOpen(false)} />}
  </>
  );
};

export default CreatePost;
