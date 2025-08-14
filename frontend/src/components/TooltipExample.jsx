import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'
import { Button } from './ui/button'
import { Info, HelpCircle, Settings } from 'lucide-react'

const TooltipExample = () => {
  return (
    <TooltipProvider>
      <div className="space-y-4 p-4">
        <h3 className="text-lg font-semibold">Tooltip Examples</h3>
        
        {/* Basic tooltip */}
        <div className="flex items-center gap-2">
          <span>Basic tooltip:</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                <Info className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>This is a basic tooltip</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Tooltip with custom positioning */}
        <div className="flex items-center gap-2">
          <span>Tooltip on top:</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                <HelpCircle className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>This tooltip appears on top</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Tooltip with longer content */}
        <div className="flex items-center gap-2">
          <span>Detailed tooltip:</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>This is a longer tooltip with more detailed information that might wrap to multiple lines.</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Tooltip on text */}
        <div className="flex items-center gap-2">
          <span>Tooltip on text:</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help text-blue-600 underline">Hover me</span>
            </TooltipTrigger>
            <TooltipContent>
              <p>You can add tooltips to any element!</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  )
}

export default TooltipExample
