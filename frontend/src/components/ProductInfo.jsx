import { useState } from 'react'
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { resolveImageUrl } from "../utils/imageUrl";
import { safeHtml } from "../utils/safeHtml";
const FilterSection = ({ title, isOpen, onToggle, children }) => {
  return (
    <div className="border-b border-gray-200">
      <button 
        className="w-full py-4  flex justify-between items-center text-left"
        onClick={onToggle}
      >
        <span className="text-sm tracking-widest  ">{title}</span>
        <span className={`transform  transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <MdOutlineKeyboardArrowDown className="w-6 h-8" />
        </span> 
      </button>
      {isOpen && (
        <div className="pb-4">
          {children}
        </div>
      )}
    </div>
  )
}
 
 
function ProductInfo({product}) {
  const [openSections, setOpenSections] = useState({
    description: false,
    style: false,
    size: false,
    material: false,
    specifications: false,
    seller: false,
  })

  const toggleSection = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }
  return ( 
    <div className="max-w sticky top-0 mx-auto  max-h-[calc(400px)] overflow-y-auto">
 

      <FilterSection
        title="DESCRIPTION"
        isOpen={openSections.description}
        onToggle={() => toggleSection('description')}
      > 
<div
  className="space-y-2 text-xs"
  dangerouslySetInnerHTML={safeHtml(product?.description)}
/>

      </FilterSection>
 
      <FilterSection 
        title="SIZE & FIT"
        isOpen={openSections.size}
        onToggle={() => toggleSection('size')}
      >
        <img src={resolveImageUrl(product.sizeChart)} alt="Product size chart" />
</FilterSection>

      <FilterSection
        title="SPECIFICATIONS"
        isOpen={openSections.specifications}
        onToggle={() => toggleSection('specifications')}
      >
      <div
        className="space-y-2 text-xs"
        dangerouslySetInnerHTML={safeHtml(product?.additionalInfo)}
      />

      </FilterSection>
    </div>
  )
}

export default ProductInfo 