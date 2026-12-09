import type { ReactNode } from "react"
import ShieldIcon from "@/components/ShieldIcon"

export default function ControlsLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <aside aria-label="About the controls library" className="library-banner">
        <div className="library-banner-inner">
          <ShieldIcon />
          <div><h2>Security Learning Library</h2><p>Practical guidance for a more secure web.</p></div>
        </div>
      </aside>
      {children}
    </div>
  )
}
