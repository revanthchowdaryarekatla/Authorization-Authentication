import React from 'react'
import { assets } from '../assets/assets'

const Header = () => {
  return (
    <div className='flex flex-col items center mt-20 px-4 text-center text-gray-800' >
      <img src={assets.header_img} className='w-36 h-36 rounded-full mb-6' />
      <h1 className='flex items-center gap-2 text-x sm:text-3xl font-medium mb-2'>Hey Developer 
        <img src={assets.hand_wave} alt="" className='w-8 aspect-square ' />
      </h1>
      <h2 className='text-3xl sm:text-5xl font-semibold mb-4'>Welcome to our App</h2>
      <p className='mb-8 max-'>Let's start with a quickproduct tour and we will have you up and running in no time!</p>
      <button>Get Started</button>
    </div>
  )
}

export default Header
